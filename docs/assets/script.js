// Load boards JSON, render cards, fetch images from Wikipedia/Wikimedia in real time.
(async function(){
  const boards = await fetch('data/boards.json').then(r=>r.json()).catch(()=>[]);
  const container = document.getElementById('boards');
  const searchInput = document.getElementById('search');

  function render(list){
    container.innerHTML = '';
    list.forEach(board=>{
      const card = document.createElement('article');
      card.className = 'board';

      const thumb = document.createElement('div');
      thumb.className = 'thumb';
      const img = document.createElement('img');
      img.alt = board.title + ' board image';
      img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="100%" height="100%" fill="#081427"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#9fbfd6" font-family="Arial, Helvetica, sans-serif" font-size="18">No image</text></svg>');
      thumb.appendChild(img);

      const meta = document.createElement('div');
      meta.className = 'meta';
      const h3 = document.createElement('h3');
      h3.textContent = board.title;
      const badges = document.createElement('div');
      badges.innerHTML = '<span class="badge">'+board.year+'</span><span class="badge">'+board.architecture+'</span>';

      const dl = document.createElement('dl');
      dl.className = 'specs';
      for(const [k,v] of Object.entries(board.specs)){
        const dt = document.createElement('dt'); dt.textContent = k; 
        const dd = document.createElement('dd'); dd.textContent = v; 
        dl.appendChild(dt); dl.appendChild(dd);
      }

      const p = document.createElement('p'); p.style.color = 'var(--muted)'; p.style.marginTop='6px'; p.textContent = board.description || '';

      meta.appendChild(h3); meta.appendChild(badges); meta.appendChild(dl); meta.appendChild(p);
      card.appendChild(thumb); card.appendChild(meta);
      container.appendChild(card);

      // fetch image in background via Wikipedia REST/search APIs
      fetchBoardImage(board.search || board.title).then(url=>{
        if(url) img.src = url;
      }).catch(()=>{});
    });
  }

  // Simple fuzzy search
  function filter(q){
    q = (q||'').toLowerCase().trim();
    if(!q) return boards;
    return boards.filter(b=>{
      return (b.title||'').toLowerCase().includes(q) ||
             (b.architecture||'').toLowerCase().includes(q) ||
             (b.description||'').toLowerCase().includes(q);
    });
  }

  searchInput.addEventListener('input', ()=> render(filter(searchInput.value)) );

  render(boards);

  // Use MediaWiki opensearch + page summary to find thumbnail
  async function fetchBoardImage(term){
    if(!term) return null;
    try{
      const opensearch = 'https://en.wikipedia.org/w/api.php?action=opensearch&search='+encodeURIComponent(term)+'&limit=1&namespace=0&format=json&origin=*';
      const os = await fetch(opensearch).then(r=>r.json());
      const link = os && os.length>=4 && os[3] && os[3][0];
      let title = null;
      if(link) {
        // extract title from the link
        const m = link.match(/\/wiki\/(.+)$/);
        if(m) title = decodeURIComponent(m[1]);
      } else if(os && os[1] && os[1][0]){
        title = os[1][0];
      }
      if(!title) title = term;
      // fetch page summary
      const summaryUrl = 'https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(title)+'?redirect=true';
      const s = await fetch(summaryUrl).then(r=>r.json());
      if(s && s.thumbnail && s.thumbnail.source) return s.thumbnail.source;
      // fallback: try Wikimedia Commons search via API
      const commonsSearch = 'https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch='+encodeURIComponent(term)+'&format=json&origin=*';
      const cs = await fetch(commonsSearch).then(r=>r.json());
      if(cs && cs.query && cs.query.search && cs.query.search[0]){
        const page = cs.query.search[0].title; // e.g., File:...
        // get imageinfo
        const imgInfoUrl = 'https://commons.wikimedia.org/w/api.php?action=query&titles='+encodeURIComponent(page)+'&prop=imageinfo&iiprop=url&format=json&origin=*';
        const ii = await fetch(imgInfoUrl).then(r=>r.json());
        const pages = ii.query && ii.query.pages;
        for(const pid in pages){
          const pageObj = pages[pid];
          if(pageObj && pageObj.imageinfo && pageObj.imageinfo[0] && pageObj.imageinfo[0].url) return pageObj.imageinfo[0].url;
        }
      }
      return null;
    }catch(e){
      return null;
    }
  }

})();
