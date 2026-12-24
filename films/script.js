const stage = document.querySelector('.carousel');
const posters = Array.from(stage.querySelectorAll('img'));
posters.forEach(img=>{
  const name=img.getAttribute('src').split('/').pop().replace(/\.png$/i,'');
  if(name!=='Welcome') img.parentElement.querySelector('.title').dataset.en=name;
});
gallery(stage,'.carousel-item',posters.findIndex(img=>img.src.endsWith('Welcome.png')),false);
