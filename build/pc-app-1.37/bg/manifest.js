/* One id per line. Each id loads bg/<id>.js. Re-read this file right before you edit it, then add only your own line. */
(function(){const ids=[
 'stomach','bloodstream','brain','circuit_city','pixel_world','inside_tv','backyard_jungle','giant_kitchen',
 'dream_world','bad_dream','cloud_kingdom','toy_box','the_moon','alien_planet','dino_valley','castle_court',
 'wild_west','future_city','pyramids','inside_painting','coloring_book','sunken_ship','ice_cave','pirate_cove',
 'inside_clock','pinball','snow_globe','bathtub_sea','under_the_bed','upside_down','mirror_maze','inside_book',
 'camp_grounds','ski_lodge','fairground','food_fest','manor_outside','city_street','boot_camp','show_bus','hallway',
 'big_top','breakfast_land','inside_whale','old_cartoon','ant_tunnels','rainbow_road'
];
const base=(document.currentScript&&document.currentScript.src||'bg/manifest.js').replace(/manifest\.js.*$/,'');
const add=(f,cb)=>{const s=document.createElement('script');s.src=base+f+'.js';s.async=false;if(cb)s.onload=cb;s.onerror=()=>console.warn('missing bg/'+f+'.js');document.head.appendChild(s)};
add('_api');ids.forEach(id=>add(id));window.__bgIds=ids})();
