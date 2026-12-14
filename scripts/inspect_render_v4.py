from pathlib import Path
import sys, subprocess
from io import BytesIO
from PIL import Image, ImageDraw

ROOT=Path(__file__).resolve().parents[1]
FF=next(ROOT.glob('node_modules/.pnpm/@remotion+compositor-win32-x64-msvc@*/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe'))
src=Path(sys.argv[1]); times=[float(x) for x in sys.argv[2:]]
cols=4; w=240; h=460
out=Image.new('RGB',(cols*w,((len(times)+cols-1)//cols)*h),'#222'); d=ImageDraw.Draw(out)
for i,sec in enumerate(times):
    data=subprocess.run([str(FF),'-v','error','-ss',str(sec),'-i',str(src),'-frames:v','1','-f','image2pipe','-vcodec','png','-'],capture_output=True,check=True).stdout
    im=Image.open(BytesIO(data)).convert('RGB'); im.thumbnail((w-8,h-25))
    x=(i%cols)*w; y=(i//cols)*h
    out.paste(im,(x+4,y+4)); d.text((x+8,y+h-22),str(sec),fill='white')
out.save(ROOT/'out'/'v4_render_contact.jpg',quality=92)
