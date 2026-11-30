export const restaurants = [
{id:'kaizu',name:'KAIZU',type:'Japanese · Ramen · Sushi',description:'Rich ramen broths, delicate sushi and a contemporary expression of Japanese flavour.',menu:'https://kaizu.nadel.ae/menu?lang=en',color:'#b97852'},
{id:'kyoko',name:'KYOKO',type:'Japanese · Thai',description:'From comforting bowls of ramen to fragrant Thai favourites and playful sushi rolls.',menu:'https://kyoko.nadel.ae/menu?lang=en',color:'#edc621'},
{id:'nashmeyyeh',name:'Nashmeyyeh',type:'Levantine · Shawarma',description:'Freshly baked bread, generous shawarma and familiar flavours, from mansaf sandwiches to traditional mains.',menu:'https://nashmeyeh.nadel.ae/',color:'#a33b33'},
{id:'fruitmania',name:'FruitMania',type:'Juices · Desserts',description:'Fresh fruit blends, signature cocktails and sweet moments, from avocado juice to colourful desserts.',menu:'./menus/fruitmania.pdf',color:'#9bb95c'},
{id:'jaj-makeena',name:'Jaj Makeena',type:'Chicken · Comfort food',description:'Makeena chicken, crisp broasted favourites and fragrant Afghani Kabuli rice, made for a satisfying meal.',menu:'https://jajmakeena.nadel.ae/',color:'#df843c'},
{id:'sakai',name:'SAKAI',type:'Japanese · Sushi',description:'Creative sushi rolls, generous sharing boxes and warming ramen with a Japanese heart.',menu:'https://sakai.nadel.ae/',color:'#b97852'}];
export const branches=[
{id:'kaizu-abu-dhabi',restaurantId:'kaizu',area:'Abu Dhabi',directions:'https://maps.app.goo.gl/in7anutSWVYBwrZq9',coordinates:[24.50309490481307,54.37582575835972],coordinateSource:'User-confirmed Google Maps pin, 2026-11-30'},
{id:'kyoko-abu-dhabi',restaurantId:'kyoko',area:'Abu Dhabi',directions:'https://maps.app.goo.gl/rzNw2CmhvTADAsDS7',coordinates:[24.459616367657265, 54.388346280394636],coordinateSource:'User-confirmed Google Maps pin, 2026-11-30'},
{id:'nashmeyyeh-abu-dhabi',restaurantId:'nashmeyyeh',area:'Abu Dhabi',directions:'https://maps.app.goo.gl/YNLm68H5DPRwXkgA9',coordinates:[24.470670975716633, 54.37951556690194],coordinateSource:'User-confirmed Google Maps pin, 2026-11-30'},
{id:'fruitmania-abu-dhabi',restaurantId:'fruitmania',area:'Abu Dhabi',directions:'https://maps.app.goo.gl/AFS4ZbR92Xp56ce19',coordinates:[24.485778556910507, 54.37991219573844],coordinateSource:'User-confirmed Google Maps pin, 2026-11-30'},
{id:'fruitmania-al-ain',restaurantId:'fruitmania',area:'Al Ain',directions:'https://maps.app.goo.gl/Ut9ZYoQMwpGV222C9',coordinates:[24.12703724378561,55.70055719572613],coordinateSource:'User-confirmed Google Maps pin, 2026-11-30'},
{id:'jaj-makeena-abu-dhabi',restaurantId:'jaj-makeena',area:'Abu Dhabi',directions:'https://maps.app.goo.gl/KinNZPcshEZNwxHdA',coordinates:[24.47110870985077, 54.34765036690217],coordinateSource:'User-confirmed Google Maps pin, 2026-11-30'},
{id:'sakai-abu-dhabi',restaurantId:'sakai',area:'Abu Dhabi',directions:'https://maps.app.goo.gl/jfdiRfaoxzjDpi968',coordinates:[24.503064391861376, 54.37571968224697],coordinateSource:'User-confirmed Google Maps pin, 2026-11-30'}];
export const byId=Object.fromEntries(restaurants.map(r=>[r.id,r]));
export const cravings=['Sushi','Ramen','Chicken','Shawarma','Desserts','Juices'];
