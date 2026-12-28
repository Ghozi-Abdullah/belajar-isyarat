// Mengisi peta UV: untuk tiap piksel, nomor segitiga dan koordinat barisentriknya
#include <math.h>
#include <stdint.h>
#define MN(a,b) ((a)<(b)?(a):(b))
#define MX(a,b) ((a)>(b)?(a):(b))
void raster(const float *uv, int nt, int S, int32_t *id, float *b0, float *b1){
  for (int t = 0; t < nt; t++){ const float *p = uv + t*6; double x0=p[0]*S-.5,y0=p[1]*S-.5,x1=p[2]*S-.5,y1=p[3]*S-.5,x2=p[4]*S-.5,y2=p[5]*S-.5, d=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0); if (fabs(d)<1e-9) continue;
    int ax=MX(0,(int)ceil(MN(x0,MN(x1,x2))-1e-6)), bx=MN(S-1,(int)floor(MX(x0,MX(x1,x2))+1e-6)), ay=MX(0,(int)ceil(MN(y0,MN(y1,y2))-1e-6)), by=MN(S-1,(int)floor(MX(y0,MX(y1,y2))+1e-6));
    for (int y=ay;y<=by;y++) for (int x=ax;x<=bx;x++){ double w1=((x-x0)*(y2-y0)-(x2-x0)*(y-y0))/d, w2=((x1-x0)*(y-y0)-(x-x0)*(y1-y0))/d, w0=1-w1-w2; if (w0<-1e-4||w1<-1e-4||w2<-1e-4) continue; long i=(long)y*S+x; id[i]=t; b0[i]=(float)w0; b1[i]=(float)w1; } }
}
