"""Rebuild local menu data from supplied PDFs (PyMuPDF + Pillow)."""
import fitz,glob,re,json,os,shutil,io
from PIL import Image
os.makedirs('public/menus',exist_ok=True)
rows=[]
for f in glob.glob('/workspace/attachments/*/*.pdf'):
 key=next(k for k in ['KAIZU','KYOKO','Nashmeyyeh','Fruitmania','Jaj','SAKAI'] if os.path.basename(f).startswith(k));rid={'Fruitmania':'fruitmania','Jaj':'jaj-makeena'}.get(key,key.lower());doc=fitz.open(f);shutil.copy(f,'public/menus/'+rid+'.pdf');category='Menu';current=None;items=[]
 for pi,p in enumerate(doc):
  blocks=p.get_text('dict')['blocks'];events=[];imgs=[]
  for b in blocks:
   if b['type']==1:
    if b['width']>60 and b['height']>60:imgs.append(b)
    continue
   for l in b['lines']:
    ss=l['spans'];text=''.join(s['text'] for s in ss).strip();s=ss[0];x,y=l['bbox'][:2];size=s['size']
    if y<35 or y>p.rect.height-35:continue
    kind='other'
    if key=='Jaj':
     if 'Bold' in s['font'] and abs(size-12)<.2:kind='name'
     elif 'Bold' in s['font'] and abs(size-13.5)<.2:kind='category'
     elif 'AED' in text:kind='price'
     elif abs(size-10.5)<.2:kind='desc'
    else:
     if abs(size-9.825)<.15 and x>170:kind='name'
     elif abs(size-13.1)<.15 and x<150:kind='category'
     elif x>650:kind='price'
     elif abs(size-7.86)<.15 and x>170:kind='desc'
    events.append((y,x,kind,text,l['bbox']))
  # PDF paint order differs from reading order; geometric order keeps each dish and its price together.
  for y,x,kind,text,box in sorted(events):
   if kind=='category':category=text;continue
   if kind=='name':
    if current and current['_page']==pi and abs(y-current['_y'])<15 and not current['_prices'] and not current['description']:
     current['name']+=' '+text;continue
    current={'id':rid+'-'+str(len(items)+1),'restaurantId':rid,'name':text,'description':'','category':category,'originalPriceAED':None,'imagePath':None,'tags':[],'branchIds':None,'source':{'filename':os.path.basename(f),'page':pi+1,'platform':'Deliveroo' if key=='Jaj' else 'Talabat'},'reviewNotes':[],'_prices':[],'_page':pi,'_y':y};items.append(current)
    near=[im for im in imgs if abs(im['bbox'][1]-y)<18 and im['bbox'][0]<170]
    if near:
     im=near[0];out='assets/'+current['id']+'.webp';Image.open(io.BytesIO(im['image'])).convert('RGB').save('public/'+out,quality=85);current['imagePath']='/'+out
   elif current and kind=='desc':current['description']+=(' ' if current['description'] else '')+text
   elif current and kind=='price':current['_prices']+=re.findall(r'\d+(?:\.\d+)?',text)
  if pi==0 and key!='Jaj':
   logo=next((im for im in imgs if 100<im['bbox'][1]<180 and im['bbox'][0]<150),None)
   if logo:Image.open(io.BytesIO(logo['image'])).convert('RGB').save('public/assets/'+rid+'-logo.webp',quality=90)
 dedup={}
 for item in items:
  prices=item.pop('_prices');item.pop('_page');item.pop('_y');item['originalPriceAED']=float(prices[-1] if key=='Jaj' else prices[0]) if prices else None
  if key=='Jaj' and len(prices)==1:item['originalPriceAED']=None;item['reviewNotes'].append('Original price not independently identifiable in promotion listing.')
  text=(item['name']+' '+item['description']).lower()
  for tag in ['chicken','beef','salmon','tuna','prawn','shrimp','spicy','vegan','vegetarian']:
   if re.search(r'\b'+tag+r'\b',text):item['tags'].append(tag)
  for tag in ['raw','cooked']:
   if re.search(r'\b'+tag+r'\b',item['name'].lower()):item['tags'].append(tag)
  if rid=='fruitmania':item['branchIds']=['fruitmania-abu-dhabi']
  n=item['name'].lower();old=dedup.get(n)
  if old and item['category'].startswith('Picks'):continue
  dedup[n]=item
 rows.extend(dedup.values());print(rid,len(dedup),'photos',sum(bool(x['imagePath']) for x in dedup.values()))
json.dump(rows,open('src/dishes.json','w'),ensure_ascii=False,indent=2)
