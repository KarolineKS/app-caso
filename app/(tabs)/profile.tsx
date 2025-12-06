import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from 'expo-clipboard';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from "expo-router";
import { doc, updateDoc } from "firebase/firestore";
import { getDownloadURL, getStorage, ref, uploadBytes } from "firebase/storage";
import { useState } from "react";
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { db } from "../../config/firebase";
import { useAuth } from "../../contexts/AuthContext";
import { useCouple } from "../../contexts/CoupleContext";

export default function Profile() {
  const { user, logout } = useAuth();
  const { couple, userProfile, partner } = useCouple();
  const router = useRouter();
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const handleLogout = () => {
    Alert.alert("Sair", "Tem certeza que deseja sair?", [
      {
        text: "Cancelar",
        style: "cancel",
      },
      {
        text: "Sair",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/login");
        },
      },
    ]);
  };

  const handleCopyInviteCode = async () => {
    if (couple?.inviteCode) {
      await Clipboard.setStringAsync(couple.inviteCode);
      Alert.alert("Copiado!", "Código de convite copiado para a área de transferência");
    }
  };

  const handlePickCouplePhoto = async () => {
    try {
      // Pedir permissão
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permissão necessária', 'Precisamos de permissão para acessar suas fotos.');
        return;
      }

      // Escolher imagem
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
      });

      if (!result.canceled && couple) {
        setUploadingPhoto(true);
        
        // Upload para Firebase Storage
        const response = await fetch(result.assets[0].uri);
        const blob = await response.blob();
        
        const storage = getStorage();
        const photoRef = ref(storage, `couples/${couple.id}/photo.jpg`);
        
        await uploadBytes(photoRef, blob);
        const photoURL = await getDownloadURL(photoRef);
        
        // Atualizar no Firestore
        await updateDoc(doc(db, 'couples', couple.id), {
          photoURL
        });
        
        Alert.alert('Sucesso!', 'Foto do casal atualizada!');
        setUploadingPhoto(false);
      }
    } catch (error) {
      console.error('Erro ao fazer upload da foto:', error);
      Alert.alert('Erro', 'Não foi possível atualizar a foto');
      setUploadingPhoto(false);
    }
  };

  const handlePickProfilePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permissão necessária', 'Precisamos de permissão para acessar suas fotos.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
      });

      if (!result.canceled && user) {
        setUploadingPhoto(true);
        
        const response = await fetch(result.assets[0].uri);
        const blob = await response.blob();
        
        const storage = getStorage();
        const photoRef = ref(storage, `users/${user.uid}/profile.jpg`);
        
        await uploadBytes(photoRef, blob);
        const photoURL = await getDownloadURL(photoRef);
        
        await updateDoc(doc(db, 'users', user.uid), {
          photoURL
        });
        
        Alert.alert('Sucesso!', 'Foto de perfil atualizada!');
        setUploadingPhoto(false);
      }
    } catch (error) {
      console.error('Erro ao fazer upload da foto:', error);
      Alert.alert('Erro', 'Não foi possível atualizar a foto');
      setUploadingPhoto(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Header com Logo */}
      <View style={styles.header}>
        <Image
          source={require("../../assets/images/logo-caso.png")}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      {/* Card do Usuário */}
      <View style={styles.profileCard}>
        <TouchableOpacity 
          style={styles.avatarContainer}
          onPress={handlePickProfilePhoto}
          disabled={uploadingPhoto}
        >
          {userProfile?.photoURL ? (
            <Image
              source={{ uri: userProfile.photoURL }}
              style={styles.avatarImage}
            />
          ) : (
            <Ionicons name="person" size={60} color="#8455EC" />
          )}
          {uploadingPhoto && (
            <View style={styles.uploadingAvatarOverlay}>
              <ActivityIndicator size="small" color="#8455EC" />
            </View>
          )}
          <View style={styles.editAvatarButton}>
            <Ionicons name="camera" size={14} color="#FFF" />
          </View>
        </TouchableOpacity>

        <Text style={styles.userName}>{userProfile?.name || "Usuário"}</Text>
        <Text style={styles.email}>{user?.email}</Text>

        <View style={styles.pointsContainer}>
          <Ionicons name="star" size={24} color="#FFB800" />
          <Text style={styles.pointsText}>{userProfile?.points || 0} pontos</Text>
        </View>
      </View>

      {/* Card do Casal */}
      <View style={styles.coupleCard}>
        <View style={styles.cardHeader}>
          <Ionicons name="heart" size={24} color="#FF6B9D" />
          <Text style={styles.cardTitle}>Meu Casal</Text>
        </View>

        <Text style={styles.coupleName}>{couple?.name || "Carregando..."}</Text>

        {/* Foto do Casal */}
        <TouchableOpacity 
          style={styles.couplePhotoContainer}
          onPress={handlePickCouplePhoto}
          disabled={uploadingPhoto}
        >
          {couple?.photoURL ? (
            <Image
              source={{ uri: couple.photoURL }}
              style={styles.couplePhoto}
            />
          ) : (
            <View style={styles.couplePhotoPlaceholder}>
              <Ionicons name="camera" size={32} color="#999" />
              <Text style={styles.couplePhotoPlaceholderText}>
                Adicionar foto do casal
              </Text>
            </View>
          )}
          {uploadingPhoto && (
            <View style={styles.uploadingOverlay}>
              <ActivityIndicator size="large" color="#8455EC" />
            </View>
          )}
          <View style={styles.editPhotoButton}>
            <Ionicons name="camera" size={16} color="#FFF" />
          </View>
        </TouchableOpacity>

        {couple?.inviteCode && (
          <TouchableOpacity
            style={styles.inviteCodeContainer}
            onPress={handleCopyInviteCode}
          >
            <View style={styles.inviteCodeContent}>
              <Ionicons name="key" size={20} color="#8455EC" />
              <View style={styles.inviteCodeInfo}>
                <Text style={styles.inviteCodeLabel}>Código de Convite</Text>
                <Text style={styles.inviteCode}>{couple.inviteCode}</Text>
              </View>
            </View>
            <Ionicons name="copy-outline" size={20} color="#8455EC" />
          </TouchableOpacity>
        )}

        {couple?.members && couple.members.length === 1 && (
          <View style={styles.warningBox}>
            <Ionicons name="information-circle" size={20} color="#FF9500" />
            <Text style={styles.warningText}>
              Compartilhe o código acima com seu parceiro(a) para completar o casal!
            </Text>
          </View>
        )}
      </View>

      {/* Card do Parceiro */}
      {partner && (
        <View style={styles.partnerCard}>
          <View style={styles.cardHeader}>
            <Ionicons name="people" size={24} color="#8455EC" />
            <Text style={styles.cardTitle}>Parceiro(a)</Text>
          </View>

          <View style={styles.partnerInfo}>
            <View style={styles.partnerAvatar}>
              <Ionicons name="person" size={32} color="#FF6B9D" />
            </View>
            <View style={styles.partnerDetails}>
              <Text style={styles.partnerName}>{partner.name}</Text>
              <Text style={styles.partnerEmail}>{partner.email}</Text>
              <View style={styles.partnerPoints}>
                <Ionicons name="star" size={16} color="#FFB800" />
                <Text style={styles.partnerPointsText}>
                  {partner.points || 0} pontos
                </Text>
              </View>
            </View>
          </View>
        </View>
      )}

      {/* Informações Adicionais */}
      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <Ionicons name="mail-outline" size={20} color="#666" />
          <Text style={styles.infoText}>Email verificado</Text>
          <Ionicons
            name={user?.emailVerified ? "checkmark-circle" : "close-circle"}
            size={20}
            color={user?.emailVerified ? "#4CAF50" : "#FF9800"}
          />
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="calendar-outline" size={20} color="#666" />
          <Text style={styles.infoText}>
            Membro desde{" "}
            {user?.metadata.creationTime
              ? new Date(user.metadata.creationTime).toLocaleDateString("pt-BR")
              : "N/A"}
          </Text>
        </View>
      </View>

      {/* Botão de Logout */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={24} color="#FFF" />
        <Text style={styles.logoutButtonText}>Sair</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    alignItems: "center",
    marginTop: 40,
    marginBottom: 24,
  },
  logo: {
    width: 100,
    height: 100,
  },
  profileCard: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 16,
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#F0EFFF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    borderWidth: 3,
    borderColor: "#8455EC",
    position: "relative",
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  editAvatarButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#8455EC",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#FFF",
  },
  uploadingAvatarOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 50,
  },
  userName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1A1A1A",
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: "#666",
    marginBottom: 16,
  },
  pointsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FFF9E6",
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#FFE5B4",
  },
  pointsText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFB800",
  },
  coupleCard: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 16,
  },
  partnerCard: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1A1A1A",
  },
  coupleName: {
    fontSize: 20,
    fontWeight: "600",
    color: "#8455EC",
    marginBottom: 16,
  },
  couplePhotoContainer: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 16,
    position: "relative",
  },
  couplePhoto: {
    width: "100%",
    height: "100%",
  },
  couplePhotoPlaceholder: {
    width: "100%",
    height: "100%",
    backgroundColor: "#F8F9FA",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#E0E0E0",
    borderStyle: "dashed",
    borderRadius: 12,
  },
  couplePhotoPlaceholderText: {
    fontSize: 14,
    color: "#999",
    marginTop: 8,
  },
  editPhotoButton: {
    position: "absolute",
    bottom: 12,
    right: 12,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#8455EC",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  uploadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  inviteCodeContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F0EFFF",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#8455EC",
  },
  inviteCodeContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  inviteCodeInfo: {
    flex: 1,
  },
  inviteCodeLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
  },
  inviteCode: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#8455EC",
    letterSpacing: 2,
  },
  warningBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#FFF9E6",
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
    borderWidth: 1,
    borderColor: "#FFE5B4",
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    color: "#FF9500",
    lineHeight: 18,
  },
  partnerInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  partnerAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#FFF0F5",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#FF6B9D",
  },
  partnerDetails: {
    flex: 1,
  },
  partnerName: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1A1A1A",
    marginBottom: 4,
  },
  partnerEmail: {
    fontSize: 13,
    color: "#666",
    marginBottom: 8,
  },
  partnerPoints: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  partnerPointsText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFB800",
  },
  infoCard: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 16,
    gap: 12,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: "#666",
  },
  logoutButton: {
    flexDirection: "row",
    backgroundColor: "#FF3B30",
    height: 56,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    shadowColor: "#FF3B30",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  logoutButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});
