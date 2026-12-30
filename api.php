<?php
// Saves and serves the website content. Needs PHP (standard on almost all web hosting).
ini_set('session.cookie_httponly','1');ini_set('session.cookie_samesite','Lax');
session_start();header('Content-Type: application/json');header('Cache-Control: no-store');
$dir=__DIR__.'/data';if(!is_dir($dir))@mkdir($dir,0755,true);
$cf="$dir/content.json";$af="$dir/auth.json";
$ht="$dir/.htaccess";if(!file_exists($ht)||strpos(file_get_contents($ht),"messages")===false)@file_put_contents($ht,"Options -Indexes\n<FilesMatch \"(auth|messages)\\.json$\">\nRequire all denied\n</FilesMatch>\n");
if(!file_exists($af))file_put_contents($af,json_encode(['user'=>'Arham ali','hash'=>password_hash('Arh5099',PASSWORD_DEFAULT)]));
$auth=json_decode(file_get_contents($af),true);
$in=json_decode(file_get_contents('php://input'),true);if(!is_array($in))$in=[];
$a=$_GET['a']??'';
function out($x,$c=200){http_response_code($c);echo json_encode($x);exit;}
function isdef($auth){return strtolower($auth['user'])==='arham ali'&&password_verify('Arh5099',$auth['hash']);}
function need(){if(empty($_SESSION['ok']))out(['ok'=>false],401);}
if($a==='get'){if(file_exists($cf)){$t=trim(file_get_contents($cf));echo $t===''?'{}':$t;}else echo '{}';exit;}
if($a==='me'){out(['ok'=>!empty($_SESSION['ok']),'def'=>isdef($auth)]);}
if($a==='login'){
  $u=strtolower(trim($in['u']??''));$p=$in['p']??'';
  if($u===strtolower($auth['user'])&&password_verify($p,$auth['hash'])){session_regenerate_id(true);$_SESSION['ok']=1;out(['ok'=>true,'def'=>isdef($auth)]);}
  sleep(1);out(['ok'=>false],401);
}
if($a==='submit'){
  $m=['id'=>substr(md5(uniqid('',true)),0,12),'t'=>date('c'),'name'=>substr(trim((string)($in['name']??'')),0,120),'email'=>substr(trim((string)($in['email']??'')),0,160),'type'=>substr((string)($in['type']??''),0,80),'budget'=>substr((string)($in['budget']??''),0,60),'message'=>substr((string)($in['message']??''),0,5000),'status'=>(($in['status']??'')==='sent')?'sent':'failed'];
  if($m['name']===''||$m['message']===''||!filter_var($m['email'],FILTER_VALIDATE_EMAIL))out(['ok'=>false],400);
  if(isset($_SESSION['last'])&&time()-$_SESSION['last']<2)out(['ok'=>false],429);$_SESSION['last']=time();
  $mf="$dir/messages.json";$all=file_exists($mf)?json_decode(file_get_contents($mf),true):[];if(!is_array($all))$all=[];
  array_unshift($all,$m);file_put_contents($mf,json_encode(array_slice($all,0,500)),LOCK_EX);out(['ok'=>true]);
}
if($a==='messages'){need();$mf="$dir/messages.json";echo file_exists($mf)?file_get_contents($mf):'[]';exit;}
if($a==='delmsg'){need();$mf="$dir/messages.json";$all=file_exists($mf)?json_decode(file_get_contents($mf),true):[];if(!is_array($all))$all=[];
  $all=array_values(array_filter($all,function($x)use($in){return ($x['id']??'')!==($in['id']??'');}));file_put_contents($mf,json_encode($all),LOCK_EX);out(['ok'=>true]);}
if($a==='contact'){
  $c=file_exists($cf)?json_decode(file_get_contents($cf),true):[];
  $to=$c['contact']['email']??'arh682902@gmail.com';if(!filter_var($to,FILTER_VALIDATE_EMAIL))$to='arh682902@gmail.com';
  $cl=function($x,$n){return substr(trim(preg_replace('/[\r\n]+/',' ',(string)$x)),0,$n);};
  $name=$cl($in['name']??'',120);$em=$cl($in['email']??'',160);$ty=$cl($in['type']??'',80);$bu=$cl($in['budget']??'',60);$msg=substr(trim((string)($in['message']??'')),0,5000);
  if($name===''||$msg===''||!filter_var($em,FILTER_VALIDATE_EMAIL))out(['ok'=>false,'err'=>'Please fill in every field with a valid email address.'],400);
  if(isset($_SESSION['lastc'])&&time()-$_SESSION['lastc']<5)out(['ok'=>false,'err'=>'Please wait a few seconds and try again.'],429);$_SESSION['lastc']=time();
  $host=preg_replace('/[^a-z0-9.\-]/','',strtolower(preg_replace('/:\d+$/','',preg_replace('/^www\./','',$_SERVER['HTTP_HOST']??'localhost'))));
  $hd="From: Website <noreply@$host>\r\nReply-To: $name <$em>\r\nContent-Type: text/plain; charset=UTF-8";
  $body="Name: $name\nEmail (reply to this): $em\nProject type: $ty\nBudget: $bu\n\n$msg";
  $ok=@mail($to,'=?UTF-8?B?'.base64_encode("New project enquiry: $ty").'?=',$body,$hd);
  $mf="$dir/messages.json";$all=file_exists($mf)?json_decode(file_get_contents($mf),true):[];if(!is_array($all))$all=[];
  array_unshift($all,['id'=>substr(md5(uniqid('',true)),0,12),'t'=>date('c'),'name'=>$name,'email'=>$em,'type'=>$ty,'budget'=>$bu,'message'=>$msg,'status'=>$ok?'sent':'failed']);
  file_put_contents($mf,json_encode(array_slice($all,0,500)),LOCK_EX);
  out(['ok'=>$ok,'err'=>$ok?'':'Your hosting did not accept the email.'],$ok?200:500);
}
if($a==='setdomain'){
  need();$new=rtrim(trim((string)($in['domain']??'')),'/');
  if(!preg_match('#^https://[a-z0-9][a-z0-9.\-]*\.[a-z]{2,}$#i',$new))out(['ok'=>false,'err'=>'Enter your address like https://www.yoursite.com'],400);
  $df="$dir/domain.txt";$old=file_exists($df)?trim(file_get_contents($df)):'https://YOURDOMAIN.COM';
  $files=array_merge(glob(__DIR__.'/*.html')?:[],[__DIR__.'/sitemap.xml',__DIR__.'/robots.txt',__DIR__.'/llms.txt']);$n=0;
  foreach($files as $f){if(!is_file($f))continue;$t=file_get_contents($f);if($t===false||strpos($t,$old)===false)continue;if(@file_put_contents($f,str_replace($old,$new,$t),LOCK_EX)!==false)$n++;}
  file_put_contents($df,$new);out(['ok'=>true,'files'=>$n,'domain'=>$new]);
}
if($a==='logout'){session_destroy();out(['ok'=>true]);}
if($a==='save'){
  need();$raw=file_get_contents('php://input');
  if(strlen($raw)>30*1024*1024||!is_array(json_decode($raw,true)))out(['ok'=>false],400);
  out(['ok'=>file_put_contents($cf,$raw,LOCK_EX)!==false]);
}
if($a==='changepw'){
  need();
  if(!password_verify($in['cur']??'',$auth['hash']))out(['ok'=>false,'err'=>'Current password is wrong.'],400);
  $np=$in['np']??'';$nu=trim($in['nu']??'');
  if(strlen($np)<8)out(['ok'=>false,'err'=>'New password must be at least 8 characters.'],400);
  if($nu!=='')$auth['user']=$nu;
  $auth['hash']=password_hash($np,PASSWORD_DEFAULT);
  file_put_contents($af,json_encode($auth),LOCK_EX);out(['ok'=>true]);
}
out(['ok'=>true,'ping'=>1]);
