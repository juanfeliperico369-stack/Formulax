import sys,numpy as np,cv2,mediapipe as mp
from mediapipe.tasks.python import vision,BaseOptions
v,out,a,b,paso=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]),int(sys.argv[5])
L=vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path='pose.task'),running_mode=vision.RunningMode.VIDEO,num_poses=1))
c=cv2.VideoCapture(v);f=c.get(cv2.CAP_PROP_FPS) or 30;c.set(cv2.CAP_PROP_POS_MSEC,a*1000);T=[];P=[];W=[];k=0
while True:
    ok,im=c.read();t=a+k/f;k+=1
    if not ok or t>b: break
    if k%paso: continue
    h,w=im.shape[:2];r=L.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(im,cv2.COLOR_BGR2RGB)),int(t*1000)+1)
    if r.pose_landmarks:
        T.append(t);P.append([[q.x*w,q.y*h,q.z*w,q.visibility] for q in r.pose_landmarks[0]]);W.append([[q.x,q.y,q.z,q.visibility] for q in r.pose_world_landmarks[0]])
np.savez(out,t=np.array(T),p=np.array(P),w=np.array(W),fps=f);print(v,f,len(T),flush=True)
