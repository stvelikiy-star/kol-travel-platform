// Browser QA fixture only; never replaces production images or validates remote availability.
const pixel='<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"></svg>';

export async function isolatePhotoCreditsImages(context,base) {
 const origin=new URL(base).origin;
 const isolated=new Set();
 await context.route("**/*",async route=>{
  const request=route.request();
  const url=new URL(request.url());
  if(request.resourceType()==="image"&&["http:","https:"].includes(url.protocol)&&url.origin!==origin){
   isolated.add(url.origin);
   await route.fulfill({status:200,contentType:"image/svg+xml",body:pixel});
   return;
  }
  await route.continue();
 });
 return isolated;
}
