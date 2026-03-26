const fs = require('fs');
const path = require('path');

const CONFIG = {
    es: { domain: 'https://novatium.com.es' },
    ar: { domain: 'https://novatium.com.ar' }
};

// Map of friendly URLs to physical files based on .htaccess logic
// This is a simplified version of the logic in .htaccess
const friendlyUrlMap = {
    // Shared / Common rules
    'transformacion-digital': 'lang_es/bpt.html',
    'sobre-nosotros': 'lang_es/aboutus.html',
    'contact-center': 'lang_es/contact_center.html',
    'industrias': 'lang_es/Industries.html',
    'outsourcing-it': 'lang_es/IT&Infrastructure.html',
    'clm': 'lang_es/clm.html',
    'ia-bot': 'lang_es/artificial_intelligence.html',
    'blog': 'lang_es/blog.html',
    'bpo': 'lang_es/bpo.html',
    'buscar': 'lang_es/Search/Search.html',
    'resultados': 'lang_es/Search/Search01.html',
    'busqueda-refinada': 'lang_es/Search/Search02.html',
    'busqueda-avanzada': 'lang_es/Search/Search03.html',
    'compliance': 'lang_es/compliance.html',
    'contacto': 'lang_es/contact.html',
    'talentos': 'lang_es/talents.html',
    'privacidad': 'lang_es/privacy.html',
    'cadena-de-suministro': 'lang_es/Supply-Chain.html',
    'automatizacion-de-procesos': 'lang_es/ourteam.html',
    'cookies': 'lang_es/cookies.html',
    'gracias': 'lang_es/thank.html',
    'finanzas': 'lang_es/finance.html',
    'recursos-humanos': 'lang_es/Human_Resources.html',

    'en': 'lang_en/index.html',
    'en/about-us': 'lang_en/aboutus.html',
    'en/contact': 'lang_en/contact.html',
    'en/industries': 'lang_en/Industries.html',
    'en/bpo': 'lang_en/bpo.html',
    'en/it-outsourcing': 'lang_en/IT&Infrastructure.html',
    'en/it-infrastructure': 'lang_en/IT&Infrastructure.html',
    'en/finance': 'lang_en/finance.html',
    'en/contact-center': 'lang_en/contact_center.html',
    'en/supply-chain': 'lang_en/Supply-Chain.html',
    'en/human-resources': 'lang_en/Human_Resources.html',
    'en/digital-transformation': 'lang_en/bpt.html',
    'en/bpt': 'lang_en/bpt.html',
    'en/ai-bot': 'lang_en/artificial_intelligence.html',
    'en/workflow-automation': 'lang_en/ourteam.html',
    'en/clm': 'lang_en/clm.html',
    'en/compliance': 'lang_en/compliance.html',
    'en/talents': 'lang_en/talents.html',
    'en/blog': 'lang_en/blog.html',
    'en/privacy': 'lang_en/privacy.html',
    'en/cookies': 'lang_en/cookies.html',
    'en/thank-you': 'lang_en/thank.html',
    'en/search': 'lang_en/Search/Search.html',
    'en/results': 'lang_en/Search/Search01.html',
    'en/refined-search': 'lang_en/Search/Search02.html',
    'en/advanced-search': 'lang_en/Search/Search03.html',

    'blog/ia-y-procesamiento-de-tokens': 'lang_es/Blog/07-09-25.html',
    'blog/inteligencia-artificial-tokens': 'lang_es/Blog/06-09-25.html',
    'blog/transformacion-digital-y-automatizacion': 'lang_es/Blog/05-09-25.html',
    'blog/servicios-compartidos-finanzas': 'lang_es/Blog/04-09-25.html',
    'blog/experiencia-cliente-omnicanal': 'lang_es/Blog/03-09-25.html',

    'en/blog/ai-and-token-processing': 'lang_en/Blog/07-09-25.html',
    'en/blog/artificial-intelligence-tokens': 'lang_en/Blog/06-09-25.html',
    'en/blog/digital-transformation-and-automation': 'lang_en/Blog/05-09-25.html',
    'en/blog/shared-services-finance': 'lang_en/Blog/04-09-25.html',
    'en/blog/customer-experience-omnichannel': 'lang_en/Blog/03-09-25.html',

    'automatizacion-bot': 'automate-bot.html',
    'gestion-calidad': 'encuesta-calidad.html',
    'bpo-finanzas': 'finance.html',
    'business-italia': 'Italy.html',
    'it-outsourcing': 'outsourcing-it.html',
};

function getPhysicalFilePath(region, loc) {
    const config = CONFIG[region];
    let relativeUrl = loc.replace(config.domain, '').replace(/^\//, '');

    // For Argentina, the sitemaps currently have the base URL without /ar/ prefix
    // But the files are in /ar/ directory.
    // If it's a regional sitemap update, we should check the corresponding folder.

    let slug = relativeUrl;
    if (region === 'es' && slug.startsWith('es/')) {
        slug = slug.replace(/^es\//, '');
    } else if (region === 'ar' && slug.startsWith('ar/')) {
        slug = slug.replace(/^ar\//, '');
    }

    if (!slug || slug === '' || slug === 'en/') {
        return path.join(region, slug === 'en/' ? 'lang_en/index.html' : 'index.html');
    }

    if (friendlyUrlMap[slug]) {
        return path.join(region, friendlyUrlMap[slug]);
    }

    // Default: check if it's a direct .html file reference (though we use friendly URLs)
    return path.join(region, slug + '.html');
}

function updateSitemap(filePath, region) {
    console.log(`Updating sitemap: ${filePath} (${region})`);
    const config = CONFIG[region];
    let content = fs.readFileSync(filePath, 'utf8');

    // Regex to find <url> blocks
    const urlRegex = /<url>([\s\S]*?)<\/url>/g;

    content = content.replace(urlRegex, (match, urlBlock) => {
        const locMatch = urlBlock.match(/<loc>(.*?)<\/loc>/);
        if (!locMatch) return match;

        let loc = locMatch[1];

        // First, ensure it uses the correct regional domain
        // Replace any existing known domains with the current regional domain
        Object.values(CONFIG).forEach(c => {
            loc = loc.replace(c.domain, config.domain);
        });

        // Ensure the location is correct for the region
        if (region === 'es' && !loc.includes('/es/')) {
             // If it's the home page or root-relative, insert /es/
             if (loc === config.domain || loc === config.domain + '/') {
                 loc = config.domain + '/es/';
             } else {
                 loc = loc.replace(config.domain, config.domain + '/es');
             }
        } else if (region === 'ar' && !loc.includes('/ar/')) {
             if (loc === config.domain || loc === config.domain + '/') {
                loc = config.domain + '/ar/';
             } else {
                loc = loc.replace(config.domain, config.domain + '/ar');
             }
        }

        const physicalFile = getPhysicalFilePath(region, loc);
        let lastmod = '';

        if (fs.existsSync(physicalFile)) {
            const stats = fs.statSync(physicalFile);
            lastmod = stats.mtime.toISOString().split('T')[0]; // YYYY-MM-DD
        } else {
            console.warn(`File not found for ${loc}: ${physicalFile}`);
            // Fallback to today if not found
            lastmod = new Date().toISOString().split('T')[0];
        }

        let updatedBlock = urlBlock.replace(/<loc>.*?<\/loc>/, `<loc>${loc}</loc>`);

        if (updatedBlock.includes('<lastmod>')) {
            updatedBlock = updatedBlock.replace(/<lastmod>.*?<\/lastmod>/, `<lastmod>${lastmod}</lastmod>`);
        } else {
            updatedBlock = updatedBlock.replace('</loc>', `</loc>\n    <lastmod>${lastmod}</lastmod>`);
        }

        return `<url>${updatedBlock}</url>`;
    });

    fs.writeFileSync(filePath, content);
}

function updateIndexSitemap(filePath, region) {
    console.log(`Updating index sitemap: ${filePath} (${region})`);
    const config = CONFIG[region];
    let content = fs.readFileSync(filePath, 'utf8');

    const sitemapRegex = /<sitemap>([\s\S]*?)<\/sitemap>/g;

    content = content.replace(sitemapRegex, (match, sitemapBlock) => {
        const locMatch = sitemapBlock.match(/<loc>(.*?)<\/loc>/);
        if (!locMatch) return match;

        let loc = locMatch[1];

        // Ensure the domain is correct
        Object.values(CONFIG).forEach(c => {
            loc = loc.replace(c.domain, config.domain);
        });

        // Ensure regional suffix and path
        if (region === 'es') {
            if (!loc.includes('/es/')) loc = loc.replace(config.domain, config.domain + '/es');
            if (!loc.includes('-es.xml')) loc = loc.replace('.xml', '-es.xml');
        } else {
            if (!loc.includes('/ar/')) loc = loc.replace(config.domain, config.domain + '/ar');
            if (!loc.includes('-ar.xml')) loc = loc.replace('.xml', '-ar.xml');
        }

        const filename = path.basename(loc);
        const physicalFile = path.join(region, filename);
        let lastmod = new Date().toISOString().split('T')[0];

        if (fs.existsSync(physicalFile)) {
            const stats = fs.statSync(physicalFile);
            lastmod = stats.mtime.toISOString().split('T')[0];
        }

        let updatedBlock = sitemapBlock.replace(/<loc>.*?<\/loc>/, `<loc>${loc}</loc>`);
        if (updatedBlock.includes('<lastmod>')) {
            updatedBlock = updatedBlock.replace(/<lastmod>.*?<\/lastmod>/, `<lastmod>${lastmod}</lastmod>`);
        } else {
            updatedBlock = updatedBlock.replace('</loc>', `</loc>\n    <lastmod>${lastmod}</lastmod>`);
        }

        return `<sitemap>${updatedBlock}</sitemap>`;
    });

    fs.writeFileSync(filePath, content);
}

function generateRobotsTxt() {
    console.log('Generating robots.txt files');
    Object.entries(CONFIG).forEach(([region, config]) => {
        const content = `User-agent: *
Allow: /
Disallow: /cgi-bin/
Disallow: /tmp/

Sitemap: ${config.domain}/sitemap.xml`;
        fs.writeFileSync(path.join(region, 'robots.txt'), content);
    });
}

function createMasterSitemap() {
    console.log('Creating master sitemap.xml');
    const today = new Date().toISOString().split('T')[0];

    // Master sitemap.xml (Root)
    const rootContent = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${CONFIG.es.domain}/es/sitemap_index-es.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${CONFIG.ar.domain}/ar/sitemap_index-ar.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
</sitemapindex>`;
    fs.writeFileSync('sitemap.xml', rootContent);

    // Spain sitemap.xml (es/sitemap.xml)
    const esContent = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${CONFIG.es.domain}/es/sitemap_index-es.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
</sitemapindex>`;
    fs.writeFileSync(path.join('es', 'sitemap.xml'), esContent);

    // Argentina sitemap.xml (ar/sitemap.xml)
    const arContent = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${CONFIG.ar.domain}/ar/sitemap_index-ar.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
</sitemapindex>`;
    fs.writeFileSync(path.join('ar', 'sitemap.xml'), arContent);
}

// Process Spain
const esSitemaps = ['sitemap-servicios-es.xml', 'sitemap-industrias-es.xml', 'sitemap-corporativo-es.xml', 'sitemap-blog-es.xml'];
esSitemaps.forEach(s => updateSitemap(path.join('es', s), 'es'));
updateIndexSitemap(path.join('es', 'sitemap_index-es.xml'), 'es');

// Process Argentina
const arSitemaps = ['sitemap-servicios-ar.xml', 'sitemap-industrias-ar.xml', 'sitemap-corporativo-ar.xml', 'sitemap-blog-ar.xml'];
arSitemaps.forEach(s => updateSitemap(path.join('ar', s), 'ar'));
updateIndexSitemap(path.join('ar', 'sitemap_index-ar.xml'), 'ar');

createMasterSitemap();
generateRobotsTxt();

console.log('Sitemaps and Robots updated successfully!');
