module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          root: ['./'],
          alias: {
            '@': './src',
          },
        },
      ],
      // react-native-reanimated/plugin must be listed last.
      // `disableInlineStylesWarning` is on because our config carries a property
      // literally named `value` (SectionBackground.value); the plugin's inline-
      // style heuristic otherwise mistakes `background.value` for a shared value
      // and wraps it in a console.warn (which also breaks the Reanimated jest
      // mock, whose build omits getUseOfValueInStyleWarning).
      ['react-native-reanimated/plugin', { disableInlineStylesWarning: true }],
    ],
  };
};
