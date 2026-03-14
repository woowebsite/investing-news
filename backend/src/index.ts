import type { Core } from '@strapi/strapi';
import axios from 'axios';
import * as cheerio from 'cheerio';

export default {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/* { strapi }: { strapi: Core.Strapi } */) { },

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  bootstrap({ strapi }: { strapi: Core.Strapi }) {
    const runCrawler = async () => {
      try {
        strapi.log.info('Starting News Crawler...');

        // Use the Entity Service directly instead of documents API to avoid TS errors and ensure backwards compatibility
        const sources = await strapi.db.query('api::source.source').findMany({ populate: true });
        const symbols = await strapi.db.query('api::symbol.symbol').findMany({ populate: true });

        if (!sources.length || !symbols.length) {
          strapi.log.info('Crawler skipped: No sources or symbols found.');
          return;
        }

        for (const source of sources) {
          try {
            strapi.log.info(`Crawling source: ${source.name} (${source.url})`);
            const response = await axios.get(source.url, {
              headers: { 'User-Agent': 'Mozilla/5.0' },
              timeout: 10000
            });
            const $ = cheerio.load(response.data);

            const selector = source.articleSelector || 'a';
            const links = $(selector);

            for (let i = 0; i < links.length; i++) {
              const element = links[i];
              const title = $(element).text().trim();
              let href = $(element).attr('href');

              if (!title || !href) continue;
              if (href.startsWith('/')) {
                const baseUrl = new URL(source.url);
                href = `${baseUrl.origin}${href}`;
              }

              // Check for symbol mentions in title
              const matchedSymbols = [];
              for (const sym of symbols) {
                const regex = new RegExp(`\\b(${sym.ticker}|${sym.name})\\b`, 'i');
                if (regex.test(title)) {
                  matchedSymbols.push(sym.id);
                }
              }

              if (matchedSymbols.length > 0) {
                // Check if article already exists
                const existing = await strapi.db.query('api::article.article').findOne({
                  where: { url: href }
                });

                if (!existing) {
                  await strapi.db.query('api::article.article').create({
                    data: {
                      title,
                      url: href,
                      publishedAt: new Date(),
                      source: source.id,
                      symbols: matchedSymbols
                    }
                  });
                  strapi.log.info(`Saved new article: ${title}`);
                }
              }
            }
          } catch (err: any) {
            strapi.log.error(`Failed to crawl source ${source.name}: ${err.message}`);
          }
        }
        strapi.log.info('Crawler finished.');
      } catch (error) {
        strapi.log.error('Crawler global error', error);
      }
    };

    // Run explicitly on startup after a delay
    setTimeout(runCrawler, 5000);

    // Then run every 15 minutes
    setInterval(runCrawler, 15 * 60 * 1000);
  },
};
