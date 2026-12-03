package com.cure.Bhulekh.Model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Plot {
	
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;
	
	@NotBlank
	@Column(length = 50, nullable = false)
	private String khata;
	
	@NotBlank
	@Column(length = 50, nullable = false)
	private String plotNo;
	
	@NotBlank
	@Column(length = 100, nullable = false)
	private String village;
	
	@NotBlank
	@Column(length = 100 , nullable = false)
	private String tahasil;
	
	@NotBlank
	@Column(length = 100 , nullable = false)
	private String district;
	
	@NotNull 
	@Column(nullable = false)
	private Double lat;
	
	@NotNull 
	@Column(nullable = false)
	private Double lng;
	
	@ManyToOne
	@JoinColumn(name = "owner_id" , nullable = false)
	private Owner owner;
}
