const createProxyConfig = (env) => {
  const isMock = env.VITE_USE_MOCK === 'true';
  const keepApiPrefix = env.VITE_KEEP_API_PREFIX === 'true';
  const target = env.VITE_API_URL || 'http://localhost:3000';

  // Define a configuração dos caminhos de proxy
  const proxyPaths = {
    '/api': {
      target,  // É possível configurar um servidor de destino diferente para cada caminho
      prefix: '/api',
      changeOrigin: true,
      // Se é necessário reescrever o caminho
      rewrite: !keepApiPrefix,
      // Regra de reescrita personalizada (opcional)
      rewriteRule: (path) => path.replace(/^\/api/, ''),
      // Outras opções de configuração do http-proxy-middleware (opcional)
      options: {
        secure: false,  // Por exemplo: se deve validar certificados SSL
        ws: true,      // Por exemplo: se deve fazer proxy de websockets
        // ...outras configurações
      }
    },
    '/auth': {
      target,
      prefix: '/auth',
      changeOrigin: true,
      rewrite: false,  // Não reescrever o caminho
      options: {
        secure: false
      }
    },
    '/ws': {
      target: env.VITE_WS_URL || 'ws://localhost:3000',
      prefix: '/ws',
      changeOrigin: true,
      rewrite: false,
      options: {
        ws: true  // Suporta websocket
      }
    }
    // Podem ser adicionadas mais configurações de caminho aqui
  };

  // Gera a configuração do proxy
  const generateProxyConfig = (pathConfig) => {
    const baseConfig = {
      target: pathConfig.target || target,
      changeOrigin: pathConfig.changeOrigin !== false,
      ...(pathConfig.options || {})
    };

    // Se for necessário reescrever e não estiver em modo mock
    if (!isMock && pathConfig.rewrite) {
      return {
        ...baseConfig,
        rewrite: pathConfig.rewriteRule || ((path) => path.replace(new RegExp(`^${pathConfig.prefix}`), '')),
        pathRewrite: pathConfig.pathRewrite || { [`^${pathConfig.prefix}`]: '' }
      };
    }

    return baseConfig;
  };

  // Devolve a configuração de proxy para todos os caminhos
  return Object.entries(proxyPaths).reduce((configs, [path, config]) => ({
    ...configs,
    [path]: generateProxyConfig(config)
  }), {});
};

module.exports = createProxyConfig;