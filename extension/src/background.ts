/// <reference types="chrome"/>

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'SET_PROXY') {
    const config: chrome.proxy.ProxyConfig = {
      mode: "fixed_servers",
      rules: {
        singleProxy: {
          scheme: "socks5",
          host: "127.0.0.1",
          port: message.port || 10808
        },
        bypassList: ["localhost", "127.0.0.1"]
      }
    };

    chrome.proxy.settings.set(
      { value: config, scope: 'regular' },
      () => {
        console.log('Proxy set to 127.0.0.1:' + (message.port || 10808));
        sendResponse({ success: true });
      }
    );
    return true; // Keep the message channel open for async response
  }

  if (message.type === 'CLEAR_PROXY') {
    chrome.proxy.settings.clear({ scope: 'regular' }, () => {
      console.log('Proxy cleared');
      sendResponse({ success: true });
    });
    return true;
  }
});

export {};
