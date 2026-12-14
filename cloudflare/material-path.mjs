// The legacy Windows database uses lowercase topmix; deployed asset paths are case-sensitive.
export function canonicalMaterialPath(path){
 return path.replace(/^(\/?public\/uploads\/materials\/)topmix\//i,"$1Topmix/");
}
