FROM nginx:1.28-alpine

COPY default.conf /etc/nginx/conf.d/default.conf

RUN nginx -t

EXPOSE 80
