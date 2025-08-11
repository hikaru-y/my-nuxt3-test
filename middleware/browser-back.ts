export default defineNuxtRouteMiddleware((to, from) => {
  if (import.meta.server) return;
  const { position } = window.history.state;
  console.log('Browser Back Middleware:', { to, from, position });
});
