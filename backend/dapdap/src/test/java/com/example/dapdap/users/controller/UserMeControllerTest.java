package com.example.dapdap.users.controller;

import com.example.dapdap.auth.domain.CustomUserDetails;
import com.example.dapdap.auth.domain.Role;
import com.example.dapdap.auth.domain.UserStatus;
import com.example.dapdap.users.domain.JobTitle;
import com.example.dapdap.users.dto.request.PasswordChangeRequest;
import com.example.dapdap.users.dto.request.UpdateMeRequest;
import com.example.dapdap.users.dto.response.PasswordChangeResponse;
import com.example.dapdap.users.dto.response.ProfileImageResponse;
import com.example.dapdap.users.dto.response.UserMeResponse;
import com.example.dapdap.users.dto.response.UserProfileUpdateResponse;
import com.example.dapdap.users.entity.User;
import com.example.dapdap.users.service.UserMeService;
import com.example.dapdap.auth.jwt.JwtFilter;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.mock.web.MockMultipartFile;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(UserMeController.class)
@AutoConfigureMockMvc(addFilters = false)
@Import(UserMeControllerTest.TestConfig.class)
class UserMeControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserMeService userMeService;

    @Autowired
    @SuppressWarnings("unused")
    private JwtFilter jwtFilter;

    @Test
    void getMe_returnsUserInfo() throws Exception {
        UserMeResponse response = new UserMeResponse(
                1L,
                "dev@example.com",
                "tester",
                "FRONTEND_DEVELOPER",
                "bio",
                "https://cdn.dapdap.com/users/1/profile/x.png",
                LocalDateTime.now(),
                LocalDateTime.now()
        );
        when(userMeService.getMe(any())).thenReturn(response);

        mockMvc.perform(get("/users/me").with(auth()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.userId").value(1))
                .andExpect(jsonPath("$.data.email").value("dev@example.com"))
                .andExpect(jsonPath("$.data.nickname").value("tester"))
                .andExpect(jsonPath("$.data.jobTitle").value("FRONTEND_DEVELOPER"));
    }

    @Test
    void updateProfile_returnsUpdatedInfo() throws Exception {
        UserProfileUpdateResponse response = new UserProfileUpdateResponse(
                1L,
                "dev@example.com",
                "newnick",
                "BACKEND_DEVELOPER",
                "new bio",
                "https://cdn.dapdap.com/users/1/profile/x.png",
                LocalDateTime.now()
        );
        when(userMeService.updateProfile(any(), any())).thenReturn(response);

        UpdateMeRequest request = new UpdateMeRequest();
        request.setNickname("newnick");
        request.setJobTitle("BACKEND_DEVELOPER");
        request.setBio("new bio");

        mockMvc.perform(
                        patch("/users/me")
                                .with(auth())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(request))
                )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.nickname").value("newnick"))
                .andExpect(jsonPath("$.data.jobTitle").value("BACKEND_DEVELOPER"))
                .andExpect(jsonPath("$.data.bio").value("new bio"));
    }

    @Test
    void uploadProfileImage_returnsUrl() throws Exception {
        ProfileImageResponse response = new ProfileImageResponse(
                "https://cdn.dapdap.com/users/1/profile/x.png",
                LocalDateTime.now()
        );
        when(userMeService.uploadProfileImage(any(), any())).thenReturn(response);

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "profile.png",
                "image/png",
                "dummy".getBytes()
        );

        mockMvc.perform(
                        multipart("/users/me/profile-image")
                                .file(file)
                                .with(auth())
                )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.profileImageUrl").value(response.getProfileImageUrl()));

        ArgumentCaptor<MultipartFile> fileCaptor = ArgumentCaptor.forClass(MultipartFile.class);
        verify(userMeService).uploadProfileImage(any(), fileCaptor.capture());
        assertThat(fileCaptor.getValue().getOriginalFilename()).isEqualTo("profile.png");
    }

    @Test
    void deleteProfileImage_returnsNullUrl() throws Exception {
        ProfileImageResponse response = new ProfileImageResponse(null, LocalDateTime.now());
        when(userMeService.deleteProfileImage(any())).thenReturn(response);

        mockMvc.perform(delete("/users/me/profile-image").with(auth()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.profileImageUrl").doesNotExist());
    }

    @Test
    void changePassword_returnsSuccess() throws Exception {
        PasswordChangeResponse response = new PasswordChangeResponse(true);
        when(userMeService.changePassword(any(), any())).thenReturn(response);

        PasswordChangeRequest request = new PasswordChangeRequest();
        request.setCurrentPassword("oldPass123!");
        request.setNewPassword("newPass123!");
        request.setConfirmPassword("newPass123!");

        mockMvc.perform(
                        patch("/users/me/password")
                                .with(auth())
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(request))
                )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.success").value(true));
    }

    private RequestPostProcessor auth() {
        User user = User.builder()
                .id(1L)
                .email("dev@example.com")
                .nickname("tester")
                .role(Role.USER)
                .status(UserStatus.ACTIVE)
                .profileUrl("https://cdn.dapdap.com/users/1/profile/x.png")
                .jobTitle(JobTitle.FRONTEND_DEVELOPER)
                .bio("bio")
                .build();

        CustomUserDetails principal = new CustomUserDetails(user);
        Authentication authentication = new UsernamePasswordAuthenticationToken(
                principal,
                null,
                principal.getAuthorities()
        );
        return SecurityMockMvcRequestPostProcessors.authentication(authentication);
    }

    @TestConfiguration
    static class TestConfig {
        @Bean
        UserMeService userMeService() {
            return Mockito.mock(UserMeService.class);
        }

        @Bean
        JwtFilter jwtFilter() {
            return Mockito.mock(JwtFilter.class);
        }
    }
}
