import { Router } from "express";

const router = Router();

router.get("/login", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Login</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            background: #f4f4f4;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
          }

          .login-box {
            background: white;
            padding: 30px;
            border-radius: 10px;
            width: 300px;
            text-align: center;
            box-shadow: 0 0 10px #ddd;
          }

          button {
            width: 100%;
            padding: 12px;
            background: #4285f4;
            color: white;
            border: none;
            cursor: pointer;
            border-radius: 5px;
          }
        </style>
      </head>
      <body>
        <div class="login-box">
          <h2>Login</h2>

          <form action="/auth/google" method="GET">
           

            <button type="submit">
              Continue with Google
            </button>
          </form>
        </div>
      </body>
    </html>
  `);
});

export default router;
