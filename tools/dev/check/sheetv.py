import cv2,numpy as np,sys,glob
tag=sys.argv[1]; names=sys.argv[2].split(',') ; H=int(sys.argv[3]) if len(sys.argv)>3 else 360
ims=[]
for n in names:
    im=cv2.imread(f'pw/{tag}_{n}.jpg'); s=H/im.shape[0]; im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
    im=cv2.copyMakeBorder(im,24,0,0,0,cv2.BORDER_CONSTANT,value=(255,255,255)); cv2.putText(im,n,(4,17),0,0.5,(0,0,0),1,cv2.LINE_AA)
    ims.append(cv2.copyMakeBorder(im,0,0,0,10,cv2.BORDER_CONSTANT,value=(220,220,220)))
rows=[];row=[];w=0
for im in ims:
    if w+im.shape[1]>1900 and row: rows.append(row);row=[];w=0
    row.append(im);w+=im.shape[1]
rows.append(row); W=max(sum(i.shape[1] for i in r) for r in rows)
out=np.vstack([cv2.copyMakeBorder(np.hstack(r),0,10,0,W-sum(i.shape[1] for i in r),cv2.BORDER_CONSTANT,value=(220,220,220)) for r in rows])
cv2.imwrite(f'pw/{tag}_sheet.jpg',out,[cv2.IMWRITE_JPEG_QUALITY,75]); print(out.shape)
