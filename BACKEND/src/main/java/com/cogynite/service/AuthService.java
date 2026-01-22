package com.cogynite.service;

import com.cogynite.api.dto.AuthResponse;
import com.cogynite.api.dto.LoginRequest;
import com.cogynite.api.dto.UserDto;
import com.cogynite.api.mapper.UserMapper;
import com.cogynite.domain.entity.User;
import com.cogynite.domain.repository.UserRepository;
import com.cogynite.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Autowired
    private JwtTokenProvider tokenProvider;
    
    @Autowired
    private UserMapper userMapper;
    
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
            .orElseThrow(() -> new RuntimeException("Credenciais inválidas"));
        
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Credenciais inválidas");
        }
        
        String token = tokenProvider.generateToken(user.getId(), user.getEmail());
        UserDto userDto = userMapper.toDto(user);
        
        return new AuthResponse(token, userDto);
    }
}
