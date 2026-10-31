export const generateEmailTemplate = (content, title = 'MedBid Solutions') => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Archivo:wght@400;700;800&family=Inter:wght@400;500;600&display=swap');
    body {
      margin: 0;
      padding: 0;
      background-color: #FAFAFA;
      font-family: 'Inter', sans-serif;
      color: #272930;
    }
    .email-container {
      max-width: 600px;
      margin: 40px auto;
      background-color: #FFFFFF;
      border: 1px solid rgba(0, 0, 0, 0.15);
      border-radius: 4px;
      overflow: hidden;
    }
    .header {
      text-align: center;
      padding: 40px 20px 30px;
      border-bottom: 1px solid rgba(0, 0, 0, 0.15);
    }
    .logo {
      font-family: 'Archivo', sans-serif;
      font-weight: 800;
      font-size: 32px;
      margin: 0;
      letter-spacing: -0.02em;
      text-transform: uppercase;
      color: #272930;
    }
    .tagline {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.15em;
      color: rgba(0, 0, 0, 0.6);
      margin: 8px 0 0;
      font-weight: 700;
    }
    .content {
      padding: 40px 30px;
      font-size: 15px;
      line-height: 1.6;
    }
    .footer {
      text-align: center;
      padding: 30px 20px;
      border-top: 1px solid rgba(0, 0, 0, 0.15);
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.2em;
      color: rgba(0, 0, 0, 0.4);
      font-weight: 700;
    }
    .button {
      display: inline-block;
      padding: 14px 35px;
      background-color: #FFD400;
      color: #272930 !important;
      text-decoration: none;
      font-size: 11px;
      font-weight: 700;
      font-family: 'Archivo', sans-serif;
      text-transform: uppercase;
      letter-spacing: 0.2em;
      margin-top: 20px;
      border-radius: 2px;
    }
    .code-box {
      background-color: rgba(0, 0, 0, 0.05);
      border: 1px solid rgba(0, 0, 0, 0.2);
      padding: 20px;
      text-align: center;
      font-size: 32px;
      font-weight: 800;
      letter-spacing: 0.2em;
      color: #272930;
      margin: 30px 0;
      font-family: 'Archivo', sans-serif;
    }
    @media only screen and (max-width: 600px) {
      .content {
        padding: 20px 15px !important;
      }
      .responsive-table {
        font-size: 12px !important;
      }
      .responsive-table th, .responsive-table td {
        padding: 8px 5px !important;
      }
      .table-wrapper {
        overflow-x: auto !important;
        -webkit-overflow-scrolling: touch;
        border: none !important;
      }
    }
  </style>
</head>
<body>
  <div class="email-container">
    <div class="header">
      <h1 class="logo">MedBid Solutions</h1>
      <p class="tagline">The Best Deals, Delivered</p>
    </div>
    <div class="content">
      ${content}
    </div>
    <div class="footer">
      <p>© ${new Date().getFullYear()} MedBid Solutions. All Rights Reserved.</p>
    </div>
  </div>
</body>
</html>
`;
