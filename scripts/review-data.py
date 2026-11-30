import json,fitz,glob,re
path='src/dishes.json';data=json.load(open(path));data=[d for d in data if d['name'] not in ['Menu Reviews Info','Go to checkout'] and not d['name'].startswith('About Jaj')]
for d in data:
 doc=fitz.open(glob.glob('/workspace/attachments/*/'+d['source']['filename'])[0]);p=d['source']['page']-1
 text=' '.join(doc[p].get_text().split());name=' '.join(d['name'].split());start=text.find(name)
 if start<0:d['reviewNotes'].append('Wrapped name requires manual text review.');continue
 tail=text[start+len(name):];price=re.search(r'AED\s*(\d+(?:\.\d+)?)',tail)
 if d['restaurantId']=='jaj-makeena':
  price=re.search(r'AED\s*\d+(?:\.\d+)?\s*AED\s*(\d+(?:\.\d+)?)',tail)
  if d['name']=='Makeena Signature Meal':
   tail=' '.join(doc[p+1].get_text().split());price=re.search(r'AED\s*\d+(?:\.\d+)?\s*AED\s*(\d+(?:\.\d+)?)',tail)
 if price:d['originalPriceAED']=float(price.group(1))
 # Source category explicitly identifies raw/cooked/vegan dishes.
 for tag in ['raw','cooked','vegan']:
  if re.search(r'\b'+tag+r'\b',d['category'].lower()) and tag not in d['tags']:d['tags'].append(tag)
 # Deliveroo Al Manhal listing explicitly identifies this branch.
 if d['restaurantId']=='jaj-makeena':d['branchIds']=['jaj-makeena-abu-dhabi']
json.dump(data,open(path,'w'),ensure_ascii=False,indent=2)
print('Reviewed entries',len(data),'unknown',[(d['name'],d['source']['page']) for d in data if d['originalPriceAED'] is None]);print('Notes',[(d['name'],d['reviewNotes']) for d in data if d['reviewNotes']])
