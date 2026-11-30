<?php
require __DIR__.'/common.php';
if(!ideare_same_origin($_SERVER)) id3_json(['ok'=>false,'error'=>'Invalid request origin.'],403);
if(!ideare_secure_token($_SESSION['id3_csrf']??null,$_SESSION['id3_csrf']??null)) $_SESSION['id3_csrf']=bin2hex(random_bytes(32));
id3_json(['ok'=>true,'csrf'=>$_SESSION['id3_csrf']]);
