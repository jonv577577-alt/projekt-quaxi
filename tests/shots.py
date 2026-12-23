import sys
from PIL import Image
o,*f=sys.argv[1:];a=[Image.open(x).convert('RGB') for x in f];w=500;h=int(w*a[0].height/a[0].width);O=Image.new('RGB',(w*len(a),h))
for i,m in enumerate(a):O.paste(m.resize((w,h)),(i*w,0))
O.save(o)
