package com.example.getway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class GetwayApplication {

	public static void main(String[] args) {
		SpringApplication.run(GetwayApplication.class, args);
	}

	@Bean
	public RouteLocator customRouteLocator(RouteLocatorBuilder builder){
		return builder.routes()
				.route("auth", r -> r.path("/users/auth/**").uri("http://user:8080"))
				.route("rendezvous", r -> r.path("/rendezvous/**").uri("http://rendez-vous:8030"))
				.route("notification", r -> r.path("/notification/**").uri("http://notification:8050"))
				.route("users", r -> r.path("/users/**").uri("http://user:8080"))
				.route("node-health", r -> r.path("/node-health/**").uri("http://lab-node-service:8090"))
				.route("notes", r -> r.path("/notes/**").uri("http://lab-node-service:8090"))
				.build();
	}
}
