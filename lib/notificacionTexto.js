export function textoNotificacion(n) {
  const nick = n.nick || "Alguien";
  switch (n.tipo) {
    case "like_perfil":
      return `${nick} ha dado like a tu perfil`;
    case "like_foto":
      return `${nick} ha dado like a tu foto`;
    case "match":
      return `¡Match con ${nick}! Ya podéis hablaros`;
    case "mensaje":
      return `${nick} te ha enviado un mensaje`;
    case "visita":
      return `${nick} ha visitado tu perfil`;
    case "amistad_recibida":
      return `${nick} quiere ser tu amigo/a`;
    case "amistad_aceptada":
      return `${nick} ha aceptado tu solicitud de amistad`;
    case "like_publicacion":
      return `${nick} ha dado like a tu publicación`;
    case "comentario":
      return `${nick} ha comentado tu publicación`;
    case "sugerencia_publicar":
      return "¿Qué tal tu experiencia hasta ahora? Publicar algo en el muro es una buena forma de que te conozcan.";
    default:
      return "Nueva notificación";
  }
}
