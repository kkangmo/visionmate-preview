// Public hosting reads its own content directly; authenticated actions keep their API.
let contentPromise;
let insightsPromise;

export function loadPublicContent() {
  if (!contentPromise) {
    contentPromise = fetch(new URL('../mock-cms.json?v=film2-20261225', import.meta.url))
      .then(async response => {
        if (!response.ok) throw new Error(`Content unavailable (${response.status})`);
        const payload = await response.json();
        if (!payload.data) throw new Error('Invalid public content');
        const connection = navigator.connection;
        const slowMobile = matchMedia('(max-width: 700px)').matches && connection &&
          (connection.saveData || ['slow-2g', '2g', '3g'].includes(connection.effectiveType) ||
            (connection.downlink > 0 && connection.downlink < 2));
        if (slowMobile && payload.data.settings.mobile_video_url === '/assets/visionmate-hero-flow-m720-v2.mp4') {
          payload.data.settings.mobile_video_url = '/assets/visionmate-hero-flow-m540-v2.mp4';
        }
        return payload.data;
      }).catch(error => { contentPromise = null; throw error; });
  }
  return contentPromise;
}

// Called only on the insights route, after the existing content has rendered.
export function loadInsights() {
  if (!insightsPromise) insightsPromise = fetchInsights().catch(error => {
    insightsPromise = null;
    throw error;
  });
  return insightsPromise;
}

async function fetchInsights() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const read = async (site, source, count) => {
      const response = await fetch(`${site}/wp-json/wp/v2/posts?per_page=${count}&_embed=wp:term,wp:featuredmedia&_fields=id,date,link,title,excerpt,_links,_embedded`, { signal: controller.signal });
      if (!response.ok) throw new Error(`Insights unavailable (${response.status})`);
      return (await response.json()).map(post => ({ ...post, source }));
    };
    const results = await Promise.allSettled([
      read('https://www.trendmate.co.kr', '트렌드메이트', 40),
      read('https://mag.diggingmate.com', '디깅매거진', 30),
    ]);
    // A partial list would drop a whole magazine, so keep the saved list instead.
    if (results.some(result => result.status === 'rejected')) throw new Error('Insights unavailable');
    const posts = results.flatMap(result => result.value).sort((a, b) => b.date.localeCompare(a.date));
    const decoder = document.createElement('textarea');
    const text = html => {
      decoder.innerHTML = String(html || '').replace(/<[^>]*>/g, '');
      return decoder.value.trim();
    };
    return posts.map(post => {
      const excerpt = text(post.excerpt?.rendered).replace(/\s*\[(…|&hellip;)\]\s*$/, '…');
      const category = (post._embedded?.['wp:term']?.[0] || []).find(term => term.name !== 'Uncategorized');
      const media = post._embedded?.['wp:featuredmedia']?.[0], sizes = media?.media_details?.sizes || {};
      return { id: `${post.source === '디깅매거진' ? 'mag' : 'tm'}-${post.id}`, source: post.source, image: sizes.medium_large?.source_url || media?.source_url || '', imageLarge: sizes.large?.source_url || '', title: text(post.title?.rendered), excerpt: excerpt.length > 160 ? excerpt.slice(0, 160) + '…' : excerpt, category: category?.name || '', sourceUrl: post.link, publishedAt: post.date, status: 'PUBLISHED', featuredOnHome: false };
    }).filter(post => post.title && post.sourceUrl);
  } finally {
    clearTimeout(timeout);
  }
}
