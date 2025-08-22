import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

// URLs dos feeds RSS do G1
const FEEDS: { [key: string]: string } = {
  Política: "https://g1.globo.com/dynamo/politica/rss2.xml",
  Economia: "https://g1.globo.com/dynamo/economia/rss2.xml",
  Tecnologia: "https://g1.globo.com/dynamo/tecnologia/rss2.xml",
  Ciência: "https://g1.globo.com/dynamo/ciencia-e-saude/rss2.xml",
  Brasil: "https://g1.globo.com/dynamo/brasil/rss2.xml",
  Mundo: "https://g1.globo.com/dynamo/mundo/rss2.xml",
};

export default function App() {
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Função para buscar notícias via rss2json (mais estável que allorigins)
  const fetchFeeds = async () => {
    setLoading(true);
    try {
      const allArticles: any[] = [];

      for (const [category, url] of Object.entries(FEEDS)) {
        const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(url)}`;
        const res = await fetch(apiUrl);
        const data = await res.json();

        if (data.items) {
          data.items.forEach((item: any) => {
            allArticles.push({
              category,
              title: item.title,
              link: item.link,
              date: new Date(item.pubDate),
              image: item.enclosure?.link || null,
            });
          });
        }
      }

      // Ordenar por data (mais recentes primeiro)
      allArticles.sort((a, b) => b.date.getTime() - a.date.getTime());
      setArticles(allArticles);
    } catch (err) {
      console.error("Erro ao carregar feeds:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeeds();
    const interval = setInterval(fetchFeeds, 5 * 60 * 1000); // atualizar a cada 5min
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-100 to-zinc-200 text-zinc-900">
      {/* Header estilizado */}
      <header className="bg-gradient-to-r from-blue-700 to-indigo-600 text-white p-6 sticky top-0 z-50 shadow-xl">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between">
          <div className="text-2xl font-extrabold tracking-tight">Brasil Informes</div>
          <div className="text-sm text-zinc-200 mt-1 sm:mt-0 italic">Seu portal de notícias atualizado</div>
        </div>
      </header>

      {/* Destaque da primeira notícia */}
      {!loading && articles.length > 0 && (
        <section className="max-w-6xl mx-auto p-4">
          <motion.a
            href={articles[0].link}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.01 }}
            className="bg-white rounded-3xl shadow-lg overflow-hidden flex flex-col md:flex-row"
          >
            {articles[0].image && (
              <img
                src={articles[0].image}
                alt={articles[0].title}
                className="md:w-1/2 object-cover max-h-96"
              />
            )}
            <div className="p-6 flex flex-col justify-between">
              <span className="text-xs text-indigo-600 font-semibold mb-2 uppercase">
                {articles[0].category}
              </span>
              <h1 className="font-extrabold text-2xl mb-4 leading-tight">
                {articles[0].title}
              </h1>
            </div>
          </motion.a>
        </section>
      )}

      {/* Grid de notícias */}
      <main className="max-w-6xl mx-auto p-4">
        {loading && <p className="text-center">Carregando notícias...</p>}

        {!loading && articles.length === 0 && (
          <p className="text-center text-red-500">Não foi possível carregar notícias.</p>
        )}

        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 mt-6">
          {articles.slice(1).map((a, idx) => (
            <motion.a
              key={idx}
              href={a.link}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.02 }}
              className="bg-white rounded-2xl shadow-md p-4 flex flex-col hover:shadow-xl transition"
            >
              {a.image && (
                <img
                  src={a.image}
                  alt={a.title}
                  className="rounded-xl mb-3 object-cover max-h-40"
                />
              )}
              <span className="text-xs text-indigo-600 font-semibold mb-1 uppercase">
                {a.category}
              </span>
              <h2 className="font-bold text-lg mb-2 line-clamp-2">{a.title}</h2>
            </motion.a>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-blue-700 to-indigo-600 text-white py-8 mt-10 text-center text-sm">
        <p>Feeds públicos do G1/GE. Projeto educativo, sem fins comerciais.</p>
        <p>© {new Date().getFullYear()} Brasil Informes.</p>
      </footer>
    </div>
  );
}
