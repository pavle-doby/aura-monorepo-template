export const common = {
  helloWorld: "Hello, World!",
  hello: "Hello, {{name}}!",
  languageSwitcher: {
    sr: "SR",
    en: "EN",
  },
  confirmRemove: {
    cancel: "Cancel",
    confirm: "Remove",
    image: {
      title: "Remove this image?",
      description: "It's deleted right away. This can't be undone.",
    },
  },
  imageUpload: {
    upload: "Upload photo",
    change: "Change",
    update: "Update",
    updateFailed: "Couldn't open the image. Try uploading it again.",
    remove: "Remove",
    hint: "JPG, PNG or WebP, up to 5 MB.",
    crop: {
      title: "Adjust photo",
      description: "Drag to re-center it. Zoom to resize it.",
      zoom: "Zoom",
      cancel: "Cancel",
      apply: "Apply",
    },
  },
  errors: {
    offline: {
      title: "No Internet Connection",
      message: "You're offline. Please check your connection and try again.",
    },
    backOnline: {
      title: "Back Online",
    },
    shared: {
      FORBIDDEN: {
        title: "Access Denied",
        message: "You do not have permission to perform this action.",
      },
      UNAUTHORIZED: {
        title: "Unauthorized",
        message: "You must be signed in to perform this action.",
      },
      NOT_FOUND: { title: "Not Found", message: "The requested resource could not be found." },
      SERVER_ERROR: {
        title: "Server Error",
        message: "An unexpected error occurred. Please try again later.",
      },
      NOT_FOUND_ENDPOINT: { title: "Not Found", message: "The requested endpoint does not exist." },
      NO_TOKEN: { title: "Session Required", message: "Please sign in to continue." },
      INVALID_TOKEN: {
        title: "Invalid Session",
        message: "Your session is invalid or has expired. Please sign in again.",
      },
      AUTH_CHECK_FAILED: {
        title: "Authentication Failed",
        message: "We could not verify your identity. Please sign in again.",
      },
      VALIDATION_ERROR: {
        title: "Validation Error",
        message: "Some fields are invalid. Please check your input and try again.",
      },
      INVALID_PAGINATION_PARAMS: {
        title: "Invalid Request",
        message: "The pagination parameters provided are invalid.",
      },
    },
    auth: {
      INVALID_CREDENTIALS: {
        title: "Invalid Credentials",
        message: "The email or password you entered is incorrect.",
      },
      UNAUTHORIZED: {
        title: "Unauthorized",
        message: "You are not authorized to perform this action.",
      },
      USER_EXISTS: {
        title: "Account Already Exists",
        message: "An account with this email address already exists.",
      },
      NO_REFRESH_TOKEN: {
        title: "Session Expired",
        message: "Your session has expired. Please sign in again.",
      },
      INVALID_REFRESH_TOKEN: {
        title: "Invalid Session",
        message: "Your session is invalid. Please sign in again.",
      },
      USER_NOT_FOUND: {
        title: "User Not Found",
        message: "No account was found with the provided information.",
      },
      BAD_REQUEST: {
        title: "Bad Request",
        message: "The request could not be processed. Please try again.",
      },
      RATE_LIMIT_EXCEEDED: {
        title: "Too Many Attempts",
        message: "You have made too many attempts. Please try again later.",
      },
      RESET_LINK_INVALID: {
        title: "Invalid Reset Link",
        message: "This reset link is invalid or has expired. Please request a new one.",
      },
      SAME_PASSWORD: {
        title: "Same Password",
        message: "Your new password must be different from your current password.",
      },
      GOOGLE_FAILED: {
        title: "Google Sign-In Failed",
        message: "We couldn't sign you in with Google. Please try again.",
      },
    },
    user: {
      NOT_FOUND: { title: "User Not Found", message: "The requested user could not be found." },
      ALREADY_EXISTS: {
        title: "User Already Exists",
        message: "An account with this information already exists.",
      },
      USERNAME_TAKEN: {
        title: "Username Taken",
        message: "This username is already taken. Try another one.",
      },
      EMAIL_TAKEN: {
        title: "Email Taken",
        message: "An account with this email already exists.",
      },
      WRONG_PASSWORD: {
        title: "Wrong Password",
        message: "Your current password is incorrect.",
      },
    },
    upload: {
      INVALID_FILE: {
        title: "Upload Failed",
        message: "The image must be a JPG, PNG, or WebP file of up to 5 MB. Please try again.",
      },
      FAILED: {
        title: "Upload Failed",
        message: "The image couldn't be uploaded. Check your connection and try again.",
      },
    },
  },
  notFound: {
    title: "Page not found",
    description: "The page you're looking for doesn't exist or was moved.",
    home: "Go to home",
  },
};
