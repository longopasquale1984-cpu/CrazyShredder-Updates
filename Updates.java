package it.longo.infinitedemolition;
import android.app.*;
import android.content.*;
import android.content.pm.*;
import android.net.Uri;
import android.provider.Settings;
import android.widget.Toast;
import org.json.*;
import java.net.*;
import java.io.*;
import java.util.Arrays;
import java.util.concurrent.*;
import java.security.MessageDigest;
import javax.net.ssl.HttpsURLConnection;
final class Updates {
 static final String REPO="longopasquale1984-cpu/CrazyShredder-Updates";
 static final ExecutorService queue=Executors.newSingleThreadExecutor();
 static final String NAME="CrazyShredder.apk";
 static HttpsURLConnection connect(String link)throws IOException{
  for(int n=0;n<5;n++){
   URL url=new URL(link);String host=url.getHost();
   if(!"https".equals(url.getProtocol())||!(host.equals("github.com")||host.equals("api.github.com")||host.equals("release-assets.githubusercontent.com")||host.equals("objects.githubusercontent.com")))throw new IOException();
   HttpsURLConnection h=(HttpsURLConnection)url.openConnection();
   h.setInstanceFollowRedirects(false);h.setConnectTimeout(8000);h.setReadTimeout(20000);
   h.setRequestProperty("User-Agent","CrazyShredder-Android");h.setUseCaches(false);
   int status=h.getResponseCode();
   if(status==200)return h;
   String next=h.getHeaderField("Location");h.disconnect();
   if(status<300||status>=400||next==null)throw new IOException();
   link=new URL(url,next).toString();
  }
  throw new IOException();
 }
 static boolean active(Game a){return !a.isFinishing()&&!a.isDestroyed();}
 static void check(Game a){
  queue.execute(()->{
   try{
    HttpsURLConnection h=connect("https://api.github.com/repos/"+REPO+"/releases/latest");
    ByteArrayOutputStream data=new ByteArrayOutputStream();
    try(InputStream in=h.getInputStream()){
     byte[] b=new byte[8192];int n;
     while((n=in.read(b))!=-1){if(data.size()+n>524288)return;data.write(b,0,n);}
    }finally{h.disconnect();}
    JSONObject j=new JSONObject(data.toString("UTF-8"));
    String tag=j.getString("tag_name");
    if(!tag.matches("v[0-9]+[.][0-9]+[.][0-9]+")||j.optBoolean("draft")||j.optBoolean("prerelease"))return;
    String version=tag.substring(1);
    PackageInfo self=a.getPackageManager().getPackageInfo(a.getPackageName(),PackageManager.GET_SIGNATURES);
    if(!newer(version,self.versionName))return;
    JSONArray assets=j.getJSONArray("assets");
    for(int k=0;k<assets.length();k++){
     JSONObject item=assets.getJSONObject(k);
     if(!NAME.equals(item.getString("name")))continue;
     String link="https://github.com/"+REPO+"/releases/download/"+tag+"/"+NAME;
     if(!link.equals(item.getString("browser_download_url")))return;
     long size=item.getLong("size");if(size<1||size>536870912)return;
     String digest=item.optString("digest","");
     String notes=j.optString("body","");
     a.runOnUiThread(()->{
      if(!active(a))return;
      new AlertDialog.Builder(a).setTitle("Crazy Shredder "+version)
       .setMessage(notes.substring(0,Math.min(1500,notes.length()))+"\n\nDownload di "+Math.round(size/1e6)+" MB")
       .setNegativeButton("Più tardi",null)
       .setPositiveButton("Aggiorna ora",(d,w)->download(a,self,version,link,size,digest)).show();
     });return;
    }
   }catch(Exception ignored){/* Offline play is always available. */}
  });
 }
 static boolean newer(String v,String old){
  String[] x=v.split("[.]"),y=old.split("[.]");
  for(int i=0;i<3;i++){int cmp=Integer.compare(Integer.parseInt(x[i]),Integer.parseInt(y[i]));if(cmp!=0)return cmp>0;}
  return false;
 }
 static void download(Game a,PackageInfo self,String version,String link,long size,String digest){
  ProgressDialog p=new ProgressDialog(a);p.setProgressStyle(ProgressDialog.STYLE_HORIZONTAL);
  p.setTitle("Scarico l’aggiornamento");p.setMax(100);p.setCancelable(false);
  java.util.concurrent.atomic.AtomicBoolean stop=new java.util.concurrent.atomic.AtomicBoolean();
  p.setButton(-2,"Annulla",(DialogInterface.OnClickListener)(d,i)->stop.set(true));p.show();
  queue.execute(()->{
   File tmp=new File(a.getCacheDir(),"incoming.apk");
   try{
    MessageDigest md=MessageDigest.getInstance("SHA-256");
    HttpsURLConnection h=connect(link);long total=0;int last=-1;
    try(InputStream in=h.getInputStream();FileOutputStream out=new FileOutputStream(tmp)){
     byte[] b=new byte[65536];int n;
     while((n=in.read(b))!=-1){
      if(stop.get()||!active(a))return;
      total+=n;if(total>size)throw new IOException();
      out.write(b,0,n);md.update(b,0,n);
      int percent=(int)(100*total/size);
      if(percent!=last){last=percent;a.runOnUiThread(()->p.setProgress(percent));}
     }
    }finally{h.disconnect();}
    StringBuilder actual=new StringBuilder("sha256:");
    for(byte b:md.digest())actual.append(String.format("%02x",b&255));
    if(total!=size||(digest.startsWith("sha256:")&&!digest.equals(actual.toString())))throw new IOException();
    PackageInfo next=a.getPackageManager().getPackageArchiveInfo(tmp.getAbsolutePath(),PackageManager.GET_SIGNATURES);
    if(next==null||!self.packageName.equals(next.packageName)||!version.equals(next.versionName)||next.versionCode<=self.versionCode||
       self.signatures==null||self.signatures.length!=1||!Arrays.equals(self.signatures,next.signatures))throw new IOException();
    if(!tmp.renameTo(UpdateFile.file(a)))throw new IOException();
    a.runOnUiThread(()->{if(active(a)&&!stop.get()){p.dismiss();install(a);}});
   }catch(Exception e){
    a.runOnUiThread(()->{if(active(a)&&!stop.get()){p.dismiss();Toast.makeText(a,"Download o verifica non riusciti. Riprova al prossimo avvio.",Toast.LENGTH_LONG).show();}});
   }finally{tmp.delete();}
  });
 }
 static void install(Game a){
  try{
   if(!a.getPackageManager().canRequestPackageInstalls()){
    a.startActivityForResult(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+a.getPackageName())),187);
    return;
   }
   a.startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(UpdateFile.URI,UpdateFile.APK).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
  }catch(Exception e){Toast.makeText(a,"Installazione non disponibile su questo dispositivo.",Toast.LENGTH_LONG).show();}
 }
}
