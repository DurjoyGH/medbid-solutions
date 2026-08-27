export const generateEmailTemplate = (content, title = '64/4 Ateliers') => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Abhaya+Libre:wght@400;500;600;700&display=swap');
    body {
      margin: 0;
      padding: 0;
      background-color: #ECE5DB;
      font-family: 'Abhaya Libre', serif;
      color: #4A1D11;
    }
    .email-container {
      max-width: 600px;
      margin: 40px auto;
      background-color: #ECE5DB;
      border: 1px solid rgba(74, 29, 17, 0.15);
      border-radius: 4px;
      overflow: hidden;
    }
    .header {
      text-align: center;
      padding: 40px 20px 30px;
      border-bottom: 1px solid rgba(74, 29, 17, 0.15);
    }
    .logo {
      height: 72px;
      width: auto;
      margin-bottom: 12px;
    }
    .tagline {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.15em;
      font-style: italic;
      color: rgba(74, 29, 17, 0.6);
      margin: 0;
    }
    .content {
      padding: 40px 30px;
      font-size: 16px;
      line-height: 1.6;
    }
    .footer {
      text-align: center;
      padding: 30px 20px;
      border-top: 1px solid rgba(74, 29, 17, 0.15);
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.2em;
      color: rgba(74, 29, 17, 0.4);
    }
    .button {
      display: inline-block;
      padding: 12px 30px;
      background-color: #4A1D11;
      color: #ECE5DB !important;
      text-decoration: none;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.2em;
      margin-top: 20px;
    }
    .code-box {
      background-color: rgba(74, 29, 17, 0.05);
      border: 1px solid rgba(74, 29, 17, 0.2);
      padding: 20px;
      text-align: center;
      font-size: 32px;
      font-weight: bold;
      letter-spacing: 0.2em;
      color: #4A1D11;
      margin: 30px 0;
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
      <!-- Ideally, use a publicly hosted absolute URL for the logo -->
      <img src="https://res.cloudinary.com/des0whrgl/image/upload/v1783250269/logo_fulgcn.png" alt="64/4 Ateliers" class="logo" />
      <p class="tagline">The Essence of Purposeful Design</p>
    </div>
    <div class="content">
      ${content}
    </div>
    <div class="footer">
      <p>© ${new Date().getFullYear()} 64/4 Ateliers. All Rights Reserved.</p>
    </div>
  </div>
</body>
</html>
`;
