package it.longo.infinitedemolition;
import android.app.Activity;
import android.webkit.*;
import android.os.*;
import android.util.AtomicFile;
import java.io.*;
import java.nio.charset.StandardCharsets;
public class Game extends Activity {
 WebView w;
 AtomicFile file,trialFile;
 public class Bridge {
 @JavascriptInterface public synchronized boolean isTrial(){return getPreferences(MODE_PRIVATE).getBoolean("trial",false);}
 @JavascriptInterface public synchronized boolean selectTrial(boolean active){
  return getPreferences(MODE_PRIVATE).edit().putBoolean("trial",active).commit();
 }
 @JavascriptInterface public synchronized String load(boolean trial){
  AtomicFile file=trial?trialFile:Game.this.file;
  try{return new String(file.readFully(),StandardCharsets.UTF_8);}catch(Exception e){return "";}
 }
 @JavascriptInterface public synchronized boolean save(String data,boolean trial){
  AtomicFile file=trial?trialFile:Game.this.file;
  FileOutputStream f=null;
  try{f=file.startWrite();f.write(data.getBytes(StandardCharsets.UTF_8));file.finishWrite(f);return true;}
  catch(Exception e){if(f!=null)file.failWrite(f);return false;}
 }
 @JavascriptInterface public void exitGame(){
  Game.this.runOnUiThread(()->{
   if(Game.this.isFinishing())return;
   Game.this.finishAndRemoveTask();
  });
 }
 @JavascriptInterface public void buzz(int ms,int a){
 Vibrator v=(Vibrator)getSystemService(VIBRATOR_SERVICE);
 if(v!=null&&v.hasVibrator())v.vibrate(VibrationEffect.createOneShot(ms,a));
 }
 }
 @Override public void onCreate(Bundle b){
 super.onCreate(b);
 file=new AtomicFile(new File(getFilesDir(),"partita.json"));
 trialFile=new AtomicFile(new File(getFilesDir(),"prova.json"));
 w=new WebView(this);
 w.setBackgroundColor(0xff072241);
 w.getSettings().setJavaScriptEnabled(true);
 w.getSettings().setAllowFileAccess(false);
 w.getSettings().setAllowContentAccess(false);
 w.getSettings().setBlockNetworkLoads(true);
 w.setWebViewClient(new WebViewClient(){public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return !"file:///android_asset/index.html".equals(r.getUrl().toString());}});
 w.addJavascriptInterface(new Bridge(),"Device");
 setContentView(w);
 if(Build.VERSION.SDK_INT>=33)getOnBackInvokedDispatcher().registerOnBackInvokedCallback(android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT,new android.window.OnBackInvokedCallback(){public void onBackInvoked(){Game.this.onBackPressed();}});
 w.loadUrl("file:///android_asset/index.html");
 Updates.check(this);
 }
 @Override protected void onDestroy(){
  if(w!=null){
   w.stopLoading();
   w.removeJavascriptInterface("Device");
   w.destroy();
   w=null;
  }
  super.onDestroy();
 }
 @Override public void onWindowFocusChanged(boolean f){super.onWindowFocusChanged(f);if(f)getWindow().getDecorView().setSystemUiVisibility(5894);}
 @Override public void onBackPressed(){if(w!=null)w.evaluateJavascript("back()",new ValueCallback<String>(){public void onReceiveValue(String v){if("true".equals(v))finishAndRemoveTask();}});}
 @Override protected void onPause(){if(w!=null){w.evaluateJavascript("sleepGame()",null);w.onPause();}super.onPause();}
 @Override protected void onResume(){super.onResume();if(w!=null)w.onResume();}
 @Override protected void onActivityResult(int request,int result,android.content.Intent data){
  super.onActivityResult(request,result,data);
  if(request==187 && getPackageManager().canRequestPackageInstalls())Updates.install(this);
 }
}
