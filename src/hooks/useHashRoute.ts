import { useEffect, useState } from 'react';

/** 极简 hash 路由：#/、#/species、#/species/{id}、#/about */
export function useHashRoute(): string {
  const [path, setPath] = useState(() => normalize(window.location.hash));

  useEffect(() => {
    const handler = () => setPath(normalize(window.location.hash));
    window.addEventListener('hashchange', handler);
    return () => window.removeEventListener('hashchange', handler);
  }, []);

  return path;
}

function normalize(hash: string): string {
  const clean = hash.replace(/^#\/?/, '').replace(/\/+$/, '');
  return clean;
}

export function navigate(path: string): void {
  window.location.hash = path === '' ? '/' : `/${path}`;
}

export function usePageMeta(title: string, description: string): void {
  useEffect(() => {
    document.title = title;
    const setMeta = (selector: string, attr: string, value: string) => {
      const element = document.head.querySelector<HTMLMetaElement>(selector);
      if (element) element.setAttribute(attr, value);
    };
    setMeta('meta[name="description"]', 'content', description);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', description);
  }, [title, description]);
}
