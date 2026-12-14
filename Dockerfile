FROM nginx:alpine

# Run nginx on unprivileged port 8080 inside the container
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy static portfolio files (including assets/resume/Kushal_Gupta_Resume.pdf)
COPY index.html landing.html /usr/share/nginx/html/
COPY assets/ /usr/share/nginx/html/assets/
COPY hire-me/ /usr/share/nginx/html/hire-me/
COPY llm-visualizer/ /usr/share/nginx/html/llm-visualizer/
COPY llm-inference-visualizer/ /usr/share/nginx/html/llm-inference-visualizer/
COPY preparation-check/ /usr/share/nginx/html/preparation-check/

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
