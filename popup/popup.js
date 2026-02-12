document.addEventListener('DOMContentLoaded', function() {
  // Elementos da interface
  const loadingElement = document.getElementById('loading');
  const resultadoElement = document.getElementById('resultado');
  const statusIconElement = document.getElementById('status-icon');
  const pontuacaoValorElement = document.getElementById('pontuacao-valor');
  const mensagemElement = document.getElementById('mensagem');
  const detalhesListaElement = document.getElementById('detalhes-lista');
  const btnHistoricoElement = document.getElementById('btn-historico');
  const btnVerificarElement = document.getElementById('btn-verificar');
  const historicoContainerElement = document.getElementById('historico-container');
  const historicoListaElement = document.getElementById('historico-lista');
  const btnVoltarElement = document.getElementById('btn-voltar');
 
  // Obter a aba atual
  chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
    const tabAtual = tabs[0];
   
    // Verificar se temos informações de segurança para esta aba
    chrome.storage.local.get(`site_${tabAtual.id}`, function(data) {
      const infoSeguranca = data[`site_${tabAtual.id}`];
     
      if (infoSeguranca) {
        // Mostrar resultados
        mostrarResultados(infoSeguranca, tabAtual.url);
      } else {
        // Se não temos informações, verificar o site
        verificarSiteAtual(tabAtual);
      }
    });
  });
 
  // Função para verificar o site atual
  function verificarSiteAtual(tab) {
    loadingElement.classList.remove('hidden');
    resultadoElement.classList.add('hidden');
    historicoContainerElement.classList.add('hidden');
   
    // Simular um tempo de verificação (em uma implementação real, isso seria feito pelo background.js)
    setTimeout(() => {
      // Verificar se já temos resultados (que podem ter sido gerados pelo background.js enquanto esperávamos)
      chrome.storage.local.get(`site_${tab.id}`, function(data) {
        const infoSeguranca = data[`site_${tab.id}`];
       
        if (infoSeguranca) {
          mostrarResultados(infoSeguranca, tab.url);
        } else {
          // Se ainda não temos resultados, mostrar uma mensagem de erro
          loadingElement.classList.add('hidden');
          resultadoElement.classList.remove('hidden');
         
          statusIconElement.className = 'status-icon alerta';
          pontuacaoValorElement.textContent = 'N/A';
          pontuacaoValorElement.className = 'pontuacao alerta';
          mensagemElement.textContent = 'Não foi possível verificar a segurança deste site. Tente novamente.';
          detalhesListaElement.innerHTML = '';
        }
      });
    }, 1500);
  }
 
  // Função para mostrar os resultados da verificação
  function mostrarResultados(infoSeguranca, url) {
    loadingElement.classList.add('hidden');
    resultadoElement.classList.remove('hidden');
    historicoContainerElement.classList.add('hidden');
   
    // Definir ícone de status
    if (infoSeguranca.nivel === 'alto') {
      statusIconElement.className = 'status-icon seguro';
    } else if (infoSeguranca.nivel === 'medio') {
      statusIconElement.className = 'status-icon alerta';
    } else {
      statusIconElement.className = 'status-icon perigo';
    }
   
    // Definir pontuação
    pontuacaoValorElement.textContent = infoSeguranca.pontuacao;
    if (infoSeguranca.pontuacao >= 80) {
      pontuacaoValorElement.className = 'pontuacao seguro';
    } else if (infoSeguranca.pontuacao >= 50) {
      pontuacaoValorElement.className = 'pontuacao alerta';
    } else {
      pontuacaoValorElement.className = 'pontuacao perigo';
    }
   
    // Definir mensagem
    mensagemElement.textContent = infoSeguranca.mensagem;
   
    // Preencher lista de detalhes
    detalhesListaElement.innerHTML = '';
   
    const resultados = infoSeguranca.resultados;
    if (resultados) {
      // Item: HTTPS
      const httpsItem = document.createElement('li');
      httpsItem.innerHTML = `
        <span class="item-icon">🔒</span>
        <span>Conexão HTTPS</span>
        <span class="item-status ${resultados.usaHTTPS ? 'status-ok' : 'status-error'}">
          ${resultados.usaHTTPS ? 'Seguro' : 'Não Seguro'}
        </span>
      `;
      detalhesListaElement.appendChild(httpsItem);
     
      // Item: Certificado
      const certificadoItem = document.createElement('li');
      certificadoItem.innerHTML = `
        <span class="item-icon">📜</span>
        <span>Certificado SSL</span>
        <span class="item-status ${resultados.certificadoInvalido ? 'status-error' : 'status-ok'}">
          ${resultados.certificadoInvalido ? 'Inválido' : 'Válido'}
        </span>
      `;
      detalhesListaElement.appendChild(certificadoItem);
     
      // Item: Domínio Suspeito
      const dominioItem = document.createElement('li');
      dominioItem.innerHTML = `
        <span class="item-icon">🔍</span>
        <span>Análise de Domínio</span>
        <span class="item-status ${resultados.dominioSuspeito ? 'status-error' : 'status-ok'}">
          ${resultados.dominioSuspeito ? 'Suspeito' : 'Confiável'}
        </span>
      `;
      detalhesListaElement.appendChild(dominioItem);
     
      // Item: Site Malicioso
      const maliciosoItem = document.createElement('li');
      maliciosoItem.innerHTML = `
        <span class="item-icon">🛡️</span>
        <span>Verificação de Malware</span>
        <span class="item-status ${resultados.siteMalicioso ? 'status-error' : 'status-ok'}">
          ${resultados.siteMalicioso ? 'Detectado' : 'Não Detectado'}
        </span>
      `;
      detalhesListaElement.appendChild(maliciosoItem);
     
      // Item: Formulários Inseguros
      const formulariosItem = document.createElement('li');
      formulariosItem.innerHTML = `
        <span class="item-icon">📝</span>
        <span>Formulários Inseguros</span>
        <span class="item-status ${resultados.temFormularioInseguro ? 'status-error' : 'status-ok'}">
          ${resultados.temFormularioInseguro ? 'Detectado' : 'Não Detectado'}
        </span>
      `;
      detalhesListaElement.appendChild(formulariosItem);
    }
  }
 
  // Função para mostrar o histórico de verificações
  function mostrarHistorico() {
    loadingElement.classList.add('hidden');
    resultadoElement.classList.add('hidden');
    historicoContainerElement.classList.remove('hidden');
   
    // Obter histórico
    chrome.storage.local.get('historico', function(data) {
      const historico = data.historico || [];
     
      // Limpar lista
      historicoListaElement.innerHTML = '';
     
      if (historico.length === 0) {
        const semHistoricoItem = document.createElement('li');
        semHistoricoItem.textContent = 'Nenhuma verificação no histórico.';
        historicoListaElement.appendChild(semHistoricoItem);
      } else {
        // Preencher lista de histórico
        historico.forEach(item => {
          const historicoItem = document.createElement('li');
         
          // Determinar classe de pontuação
          let pontuacaoClasse = '';
          if (item.pontuacao >= 80) {
            pontuacaoClasse = 'pontuacao-alta';
          } else if (item.pontuacao >= 50) {
            pontuacaoClasse = 'pontuacao-media';
          } else {
            pontuacaoClasse = 'pontuacao-baixa';
          }
         
          // Formatar data
          const data = new Date(item.timestamp);
          const dataFormatada = `${data.toLocaleDateString()} ${data.toLocaleTimeString()}`;
         
          historicoItem.innerHTML = `
            <div class="historico-dominio">${item.dominio}</div>
            <div class="historico-url">${item.url}</div>
            <div class="historico-data">
              ${dataFormatada}
              <span class="historico-pontuacao ${pontuacaoClasse}">${item.pontuacao}</span>
            </div>
          `;
         
          historicoListaElement.appendChild(historicoItem);
        });
      }
    });
  }
 
  // Event Listeners
  btnHistoricoElement.addEventListener('click', mostrarHistorico);
 
  btnVerificarElement.addEventListener('click', function() {
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      verificarSiteAtual(tabs[0]);
    });
  });
 
  btnVoltarElement.addEventListener('click', function() {
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      const tabAtual = tabs[0];
     
      chrome.storage.local.get(`site_${tabAtual.id}`, function(data) {
        const infoSeguranca = data[`site_${tabAtual.id}`];
       
        if (infoSeguranca) {
          mostrarResultados(infoSeguranca, tabAtual.url);
        } else {
          verificarSiteAtual(tabAtual);
        }
      });
    });
  });
});