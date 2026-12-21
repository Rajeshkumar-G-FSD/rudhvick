from PIL import Image
from pathlib import Path
base=Path('/mnt/data/ridhvick-website')
files={
 'weavora':'/mnt/data/1000542116.png','rezon':'/mnt/data/1000542115.png','parque':'/mnt/data/1000542114.png','avro':'/mnt/data/1000542113.png','vayro':'/mnt/data/1000542112.png','crewOn':'/mnt/data/1000542126.png','home':'/mnt/data/1000542127.png'}
for name,path in files.items():
 im=Image.open(path).convert('RGB')
 im.save(base/'public/reference'/f'{name.lower()}.jpg',quality=92)
 if name=='home':
  crops={'home-hero':(500,60,1536,380),'home-factory':(0,820,445,1024)}
 else:
  crops={f'{name.lower()}-hero':(600,60,1536,365),f'{name.lower()}-showcase':(380,625,915,930),f'{name.lower()}-side':(1215,625,1536,930)}
  # product category top images: use broad top slices of each tile; tile boundaries differ slightly but are close across the supplied designs
  starts=[32,272,427,583,739,895,1052,1208,1365]
  ends=[265,421,577,733,889,1046,1202,1359,1520]
  for i,(x1,x2) in enumerate(zip(starts,ends)):
   crops[f'{name.lower()}-cat-{i+1}']=(x1,430,x2,537)
 for key,box in crops.items():
  out=im.crop(box)
  out.save(base/'public/images'/f'{key}.jpg',quality=90)
