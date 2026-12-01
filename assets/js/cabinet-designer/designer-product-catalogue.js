/* IDEARE Phase 4: appliance, dining and accessory profiles. Extracted from the audited implementation. */
// A curated, concept-level catalogue. All measurements are W x H x D in mm,
// common planning STARTING sizes, not manufacturer specifications or constraints.
const products=[
 ['Integrated in cabinet','integrated-fridge','Fridge & freezer',600,2000,600,'fridge'],
 ['Integrated in cabinet','integrated-hob','Hob',600,850,600,'hob-unit'],
 ['Integrated in cabinet','integrated-oven','Oven',600,850,600,'oven-unit'],
 ['Integrated in cabinet','integrated-hob-oven','Hob & oven',600,850,600,'range'],
 ['Integrated in cabinet','integrated-microwave','Microwave oven',600,600,600,'microwave-unit'],
 ['Integrated in cabinet','integrated-combi','Combi oven',600,850,600,'combi-unit'],
 ['Integrated in cabinet','integrated-oven-micro','Oven & microwave oven',600,2000,600,'tower-combi'],
 ['Integrated in cabinet','integrated-dishwasher','Dishwasher',600,820,600,'dishwasher'],
 ['Integrated in cabinet','integrated-hood','Extractor hood',600,550,500,'hood'],
 ['Freestanding','free-fridge','Fridge & freezer',700,1850,700,'fridge'],
 ['Freestanding','free-fridge-side','Side-by-side refrigerator',900,1800,750,'fridge'],
 ['Freestanding','free-hob','Hob with cooker',600,900,600,'range'],
 ['Freestanding','free-hood','Extractor hood',600,550,500,'hood'],
 ['Freestanding','free-microwave','Microwave oven',520,320,420,'microwave'],
 ['Freestanding','free-dishwasher','Dishwasher',600,850,600,'dishwasher'],
 ['Freestanding','free-fridge-french','French-door refrigerator',910,1820,760,'fridge'],
 ['Freestanding','free-fridge-four','Four-door refrigerator',910,1820,750,'fridge'],
 ['Freestanding','free-upright-freezer','Upright freezer',600,1750,650,'upright-freezer'],
 ['Freestanding','free-chest-freezer','Chest freezer',950,850,600,'chest-freezer'],
 ['Freestanding','free-wine-cooler','Wine cooler',595,820,570,'wine-cooler'],
 ['Freestanding','free-beverage-cooler','Beverage cooler',480,850,510,'wine-cooler'],
 ['Freestanding','free-compact-dishwasher','Slimline dishwasher',450,850,600,'dishwasher'],
 ['Freestanding','free-wide-range','900 mm range cooker',900,900,650,'range'],
 ['Freestanding','free-washer','Front-load washing machine',600,850,600,'washer'],
 ['Freestanding','free-dryer','Tumble dryer',600,850,650,'dryer'],
 ['Freestanding','free-water-dispenser','Water dispenser',330,1050,370,'dispenser'],
 ['Integrated in cabinet','integrated-steam-oven','Steam oven unit',600,850,600,'oven-unit'],
 ['Integrated in cabinet','integrated-coffee','Coffee machine tower',600,2050,600,'coffee-tower'],
 ['Tables','table-2','Up to 2 seats',800,750,800,'table'],
 ['Tables','table-4','Up to 4 seats',1200,750,800,'table'],
 ['Tables','table-6','Up to 6 seats',1600,750,850,'table'],
 ['Tables','table-8','Up to 8 seats',2200,750,900,'table'],
 ['Tables','wall-table','Wall-mounted table',1000,750,500,'wall-table'],
 ['Dining chairs','chair-padded','Upholstered chair',470,850,520,'chair-padded'],
 ['Dining chairs','chair-wood','Non-upholstered chair',450,850,500,'chair'],
 ['Dining chairs','chair-fold','Foldable chair',450,820,480,'chair'],
 ['Dining chairs','chair-stack','Stackable chair',460,800,480,'chair'],
 ['Dining chairs','chair-kids',"Children’s chair",360,650,380,'chair'],
 ['Bar furniture','bar-table','Bar table',1200,1050,550,'bar-table'],
 ['Bar furniture','bar-stool','Bar stool',420,750,420,'bar-stool'],
 ['Bar furniture','bar-fold','Foldable bar stool',420,740,420,'bar-stool'],
 ['Bar furniture','bar-adjust','Height-adjustable stool',420,720,420,'bar-stool'],
 ['Stools & benches','stool','Stool',420,450,420,'stool'],
 ['Stools & benches','bench','Bench',1200,450,420,'bench'],
 ['Stools & benches','step-stool','Step stool',420,400,420,'step'],
 ['Extras','trolley','Trolley',600,850,400,'trolley'],
 ['Extras','step-ladder','Step stool & ladder',480,1200,700,'ladder'],
 ['Extras','island','Kitchen island',1600,900,900,'island'],
 ['Extras','wall-shelf','Wall shelves',900,40,250,'wall-shelf'],
 ['Extras','accessory-rack','Kitchen accessories rack',600,320,180,'rack'],
 ['Extras','waste','Freestanding waste sorting',500,750,450,'waste'],
 ['Wall organisers','wall-organiser','Wall organiser',800,500,140,'organiser'],
 ['Wall organisers','wall-rail','Utensil rail',800,45,100,'rail'],
 ['Wall organisers','dish-rack','Dish drainer',650,260,300,'rack'],
 ['Complementary items','lighting','Under-cabinet lighting',900,30,80,'lighting'],
 ['Complementary items','storage','Interior organiser',550,150,450,'storage'],
 ['Complementary items','safety','Child safety latch',80,45,50,'safety']
].map(([group,id,name,width,height,depth,shape])=>({group,id,name,width,height,depth,shape}));
const productById=new Map(products.map(p=>[p.id,p]));
const findProfile=item=>{
 if(item?.catalogId&&productById.has(item.catalogId))return productById.get(item.catalogId);
 const kind=String(item?.kind||item||'').toLowerCase();
 return products.find(p=>p.name.toLowerCase()===kind)||
  (/fridge|freezer|refrigerator/.test(kind)?productById.get('free-fridge'):
   /microwave/.test(kind)?productById.get('free-microwave'):
   /dishwasher/.test(kind)?productById.get('free-dishwasher'):
   /extractor|hood/.test(kind)?productById.get('free-hood'):
   /oven/.test(kind)?productById.get('integrated-oven'):
   /hob/.test(kind)?productById.get('integrated-hob'):
   /island/.test(kind)?productById.get('island'):
   /trolley/.test(kind)?productById.get('trolley'):
   /bar stool|bar chair/.test(kind)?productById.get('bar-stool'):
   /chair/.test(kind)?productById.get('chair-wood'):
   /bench/.test(kind)?productById.get('bench'):
   /stool/.test(kind)?productById.get('stool'):
   /table/.test(kind)?productById.get('table-4'):
   /rail/.test(kind)?productById.get('wall-rail'):
   /lighting|led/.test(kind)?productById.get('lighting'):
   /waste/.test(kind)?productById.get('waste'):
   /rack/.test(kind)?productById.get('accessory-rack'):
   /wall shel/.test(kind)?productById.get('wall-shelf'):
   productById.get('storage'));
};

export { products, productById, findProfile };
