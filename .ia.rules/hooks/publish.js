module.exports = async function publicar({ args, rootDir }) {
  if (args.length) throw new Error('Uso: npm run publish');
  const { publicarCheckout } = await import('../../_i.caminus/build/publicar-pages.ts');
  await publicarCheckout(rootDir);
};
