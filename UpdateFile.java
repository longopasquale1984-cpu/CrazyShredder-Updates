package it.longo.infinitedemolition;
import android.content.*;
import android.database.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;
public final class UpdateFile extends ContentProvider {
 static final String APK="application/vnd.android.package-archive";
 static final Uri URI=Uri.parse("content://it.longo.infinitedemom1test.updates/CrazyShredder.apk");
 static File file(Context c){return new File(c.getCacheDir(),"verified.apk");}
 public boolean onCreate(){return true;}
 public String getType(Uri u){return URI.equals(u)?APK:null;}
 public ParcelFileDescriptor openFile(Uri u,String mode)throws FileNotFoundException{
  if(!URI.equals(u)||!"r".equals(mode))throw new FileNotFoundException();
  return ParcelFileDescriptor.open(file(getContext()),ParcelFileDescriptor.MODE_READ_ONLY);
 }
 public Cursor query(Uri u,String[] p,String s,String[] args,String order){
  if(!URI.equals(u))return null;
  if(p==null)p=new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE};
  MatrixCursor m=new MatrixCursor(p);MatrixCursor.RowBuilder row=m.newRow();
  for(String col:p)row.add(OpenableColumns.SIZE.equals(col)?Long.valueOf(file(getContext()).length()):OpenableColumns.DISPLAY_NAME.equals(col)?"CrazyShredder.apk":null);
  return m;
 }
 public Uri insert(Uri u,ContentValues v){throw new UnsupportedOperationException();}
 public int update(Uri u,ContentValues v,String s,String[] a){throw new UnsupportedOperationException();}
 public int delete(Uri u,String s,String[] a){throw new UnsupportedOperationException();}
}
