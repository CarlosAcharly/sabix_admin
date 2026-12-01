<template>
  <div>
    <div class="mb-6">
      <h1 class="text-h4 font-weight-bold">Ayuda</h1>
      <p class="text-body-1 text-medium-emphasis">Accede a las herramientas de soporte de la plataforma</p>
    </div>

    <v-card rounded="lg">
      <v-card-text class="pa-6">
        <v-icon icon="mdi-lifebuoy" color="primary" size="48" class="mb-4" />
        <h2 class="text-h6 font-weight-bold mb-2">¿Necesitas ayuda?</h2>
        <p class="text-body-1 text-medium-emphasis mb-4">
          Consulta las solicitudes de soporte y las conversaciones disponibles para tu cuenta.
        </p>
        <div class="d-flex flex-wrap ga-2">
          <v-btn color="primary" prepend-icon="mdi-headset" to="/chat/support">Solicitudes de soporte</v-btn>
          <v-btn variant="outlined" prepend-icon="mdi-message-text" to="/chat">Conversaciones</v-btn>
        </div>
      </v-card-text>
    </v-card>
  </div>
</template>
