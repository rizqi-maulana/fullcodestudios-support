import path from 'path'
import { app, ipcMain } from 'electron'
import { createWindow } from './helpers'

  ; (async () => {
    await app.whenReady()

    const mainWindow = createWindow('main', {
      width: 1000,
      height: 600,
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
      },
    })

    // Function to load offline page
    const loadOfflinePage = () => {
      const offlineHTML = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Offline - FullCodeStudios Dashboard</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
    }
    body {
      background: linear-gradient(135deg, #f0f4f5, #e2e8eb);
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
    }
    .container {
      max-width: 600px;
      width: 100%;
      text-align: center;
    }
    .icon-container {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 120px;
      height: 120px;
      background: #142F32;
      border-radius: 50%;
      margin-bottom: 2rem;
    }
    .icon {
      width: 60px;
      height: 60px;
      color: white;
    }
    h1 {
      font-size: 2.5rem;
      color: #142F32;
      margin-bottom: 1rem;
    }
    p {
      font-size: 1.2rem;
      color: #64748b;
      line-height: 1.6;
      margin-bottom: 2rem;
    }
    .btn {
      display: inline-block;
      padding: 0.8rem 2rem;
      background: #142F32;
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      text-decoration: none;
    }
    .btn:hover {
      background: #1a3a3d;
      transform: translateY(-2px);
      box-shadow: 0 10px 20px rgba(20, 47, 50, 0.2);
    }
    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none;
    }
    .status {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 1rem;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 9999px;
      color: #64748b;
      margin-top: 1.5rem;
      font-size: 0.9rem;
    }
    .status-indicator {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: #ef4444;
    }
    @media (max-width: 640px) {
      h1 {
        font-size: 2rem;
      }
      
      p {
        font-size: 1rem;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="icon-container">
      <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
      </svg>
    </div>
    
    <h1>No Internet Connection</h1>
    <p>We're sorry, but you appear to be offline. This application requires an active internet connection to function properly.</p>
    
    <button class="btn" onclick="retryConnection()">Retry Connection</button>
    
    <div class="status">
      <span class="status-indicator"></span>
      <span>Offline</span>
    </div>
  </div>
  <script>
    function retryConnection() {
      const btn = document.querySelector('.btn');
      const originalText = btn.textContent;
      btn.textContent = 'Connecting...';
      btn.disabled = true;
      
      // Try to navigate to the main URL
      window.location.href = 'https://support.fullcodestudios.com';
      
      // Reset button after timeout if still on offline page
      setTimeout(function() {
        if (window.location.href.startsWith('data:text/html')) {
          btn.textContent = originalText;
          btn.disabled = false;
          alert("Still offline. Please check your internet connection.");
        }
      }, 3000);
    }
    
    // Listen for online/offline events
    window.addEventListener('online', function() {
      document.querySelector('.status-indicator').style.background = '#10b981';
      document.querySelector('.status span:last-child').textContent = 'Online';
      // Auto-redirect when connection is restored
      setTimeout(function() {
        window.location.href = 'https://support.fullcodestudios.com';
      }, 1000);
    });
    
    window.addEventListener('offline', function() {
      document.querySelector('.status-indicator').style.background = '#ef4444';
      document.querySelector('.status span:last-child').textContent = 'Offline';
    });
  </script>
</body>
</html>
    `
      mainWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(offlineHTML)}`)
    }

    // Try to load the main URL
    try {
      await mainWindow.loadURL('https://support.fullcodestudios.com')
      mainWindow.webContents.closeDevTools()
    } catch (error) {
      // If loading fails, show offline page
      loadOfflinePage()
      console.error('Failed to load URL:', error)
    }

    // Listen for navigation failures (when internet disconnects)
    mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
      // Ignore aborted loads (errorCode -3)
      if (errorCode !== -3) {
        console.error('Failed to load:', errorCode, errorDescription)
        loadOfflinePage()
      }
    })

    // Optional: Add IPC handler to retry connection from renderer
    ipcMain.on('retry-connection', async () => {
      try {
        await mainWindow.loadURL('https://support.fullcodestudios.com')
      } catch (error) {
        loadOfflinePage()
      }
    })

  })()

app.on('window-all-closed', () => {
  app.quit()
})
