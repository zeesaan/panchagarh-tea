FROM nginx:alpine

# Remove default Nginx website
RUN rm -rf /usr/share/nginx/html/*

# Copy the complete public website (English, Bangla, products, blog, and assets).
COPY *.html *.png *.webp *.xml robots.txt /usr/share/nginx/html/
COPY assets/ /usr/share/nginx/html/assets/
COPY products/ /usr/share/nginx/html/products/
COPY blog/ /usr/share/nginx/html/blog/
COPY bn/ /usr/share/nginx/html/bn/

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
