export function validateUsername(req, res, next) {
  const { username } = req.body;

  if (!username || username.length < 3) {
    return res.status(400).json({
      message: "Username must be at least 3 characters long",
    });
  }

  next();
}

export function validatePassword(req, res, next) {
  const { password } = req.body;

  const strongRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8,}$/;

  if (!password || !strongRegex.test(password)) {
    return res.status(400).json({
      message:
        "Password must be at least 8 chars, include upper, lower, and a number",
    });
  }

  next();
}