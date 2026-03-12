import puppeteer from 'puppeteer';

(async () => {
  console.log('Starting puppeteer...');
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log('BROWSER EXCEPTION:', msg.text());
    }
  });

  page.on('pageerror', err => {
    console.log('PAGE ERROR:', err.toString());
  });

  await page.goto('http://localhost:5173/login', { waitUntil: 'networkidle0' });
  console.log('At login page, logging in...');
  
  // Try to login as doctor
  await page.type('input[name="email"]', 'doctor@hsptl.com');
  await page.type('input[name="password"]', 'password123');
  await page.click('button[type="submit"]');

  await page.waitForNavigation({ waitUntil: 'networkidle0' });
  console.log('Current URL after login:', page.url());
  
  // wait 5 seconds to catch any delayed errors
  await new Promise(r => setTimeout(r, 5000));

  await browser.close();
})();
