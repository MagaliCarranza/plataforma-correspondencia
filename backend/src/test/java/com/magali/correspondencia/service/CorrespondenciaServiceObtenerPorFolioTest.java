package com.magali.correspondencia.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.BDDMockito.given;

import com.magali.correspondencia.dto.CorrespondenciaResponse;
import com.magali.correspondencia.exception.RecursoNoEncontradoException;
import com.magali.correspondencia.model.Area;
import com.magali.correspondencia.model.Correspondencia;
import com.magali.correspondencia.model.EstadoCorrespondencia;
import com.magali.correspondencia.model.Prioridad;
import com.magali.correspondencia.model.Rol;
import com.magali.correspondencia.model.TipoCorrespondencia;
import com.magali.correspondencia.model.TipoRemitente;
import com.magali.correspondencia.model.Usuario;
import com.magali.correspondencia.repository.AreaRepository;
import com.magali.correspondencia.repository.CorrespondenciaRepository;
import com.magali.correspondencia.repository.SecuenciaFolioRepository;
import com.magali.correspondencia.repository.UsuarioRepository;
import java.time.Instant;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class CorrespondenciaServiceObtenerPorFolioTest {

    @Mock private CorrespondenciaRepository correspondenciaRepository;
    @Mock private SecuenciaFolioRepository secuenciaRepository;
    @Mock private AreaRepository areaRepository;
    @Mock private UsuarioRepository usuarioRepository;
    @InjectMocks private CorrespondenciaService correspondenciaService;

    @Test
    void devuelveLaCorrespondenciaCuandoElFolioExiste() {
        Correspondencia c = correspondenciaDemo("CORR-2026-0001");
        given(correspondenciaRepository.findByFolio("CORR-2026-0001"))
                .willReturn(Optional.of(c));

        CorrespondenciaResponse resp = correspondenciaService.obtenerPorFolio("CORR-2026-0001");

        assertThat(resp.folio()).isEqualTo("CORR-2026-0001");
        assertThat(resp.areaDestino()).isEqualTo("Sistemas");
        assertThat(resp.estado()).isEqualTo("RECIBIDA");
    }

    @Test
    void lanzaRecursoNoEncontradoCuandoElFolioNoExiste() {
        given(correspondenciaRepository.findByFolio("CORR-2026-9999"))
                .willReturn(Optional.empty());

        assertThatThrownBy(() -> correspondenciaService.obtenerPorFolio("CORR-2026-9999"))
                .isInstanceOf(RecursoNoEncontradoException.class)
                .hasMessageContaining("CORR-2026-9999");
    }

    private Correspondencia correspondenciaDemo(String folio) {
        Area area = Area.builder().id(1L).nombre("Sistemas").activo(true).build();
        Usuario recep = Usuario.builder()
                .id(1L)
                .username("recep")
                .nombreCompleto("Recep Demo")
                .email("recep@local")
                .passwordHash("hash")
                .rol(Rol.RECEPCIONISTA)
                .area(area)
                .build();
        return Correspondencia.builder()
                .id(1L)
                .folio(folio)
                .fechaRecepcion(Instant.parse("2026-11-01T10:00:00Z"))
                .remitente("Juzgado 5")
                .tipoRemitente(TipoRemitente.EXTERNO)
                .asunto("Oficio 1")
                .tipo(TipoCorrespondencia.OFICIO)
                .prioridad(Prioridad.NORMAL)
                .areaDestino(area)
                .estado(EstadoCorrespondencia.RECIBIDA)
                .recepcionadoPor(recep)
                .build();
    }
}
