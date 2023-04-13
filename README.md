# wishmaster

not a drug store

1. create `.env` file based on `.env.example`
2. setup docker
3. run your application

## Specs

- typescript as the main language
- nestjs as a framework
- mongodb (docker image) is the main and only database
- pm2 should be used as auto-scaler for production start script

## Main logic

### products

- GET - get products (FBI logic - jwt)
- POST - add single product (admin)
- GET - get single product info (FBI logic - jwt)
- GET - get single product image as binary data cropped for 180x180 (FBI logic - jwt)

### users

- GET - get all users (only for admin - jwt)
- GET - get single user (only for admin and the same user - jwt)
- POST - create new user

### orders

- GET - get all orders (only for admin - jwt)
- POST - add new order (for existing users)
- PUT - update order status (only for admin)
- GET - single order (only for admin and the same user - jwt)

### system

- GET - get platform health

## FBI Logic

If user type is `FBI` all requests for data should go to `https://dummyjson.com/` and be same for the next 2 hours (or due to the platform restart).

_ALL POST/PUT requests should return '404 status code'_
