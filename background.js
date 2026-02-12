// Importar funções de verificação de segurança
importScripts('utils/security-checks.js');
 
// Escuta quando uma nova página é carregada
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url && tab.url.startsWith('http')) {
    verificarSegurancaSite(tab.url, tabId);
  }
});
 
async function verificarSegurancaSite(url, tabId) {
  try {
    // Obter resultados de todas as verificações de segurança
    const resultados = await realizarVerificacoesSite(url);
   
    // Calcular pontuação de segurança geral (0-100)
    const pontuacao = calcularPontuacaoSeguranca(resultados);
   
    // Determinar nível de segurança com base na pontuação
    let nivelSeguranca, mensagem, cor;
   
    if (pontuacao >= 80) {
      nivelSeguranca = 'alto';
      mensagem = 'Este site parece seguro.';
      cor = 'verde';
    } else if (pontuacao >= 50) {
      nivelSeguranca = 'medio';
      mensagem = 'Este site tem algumas questões de segurança.';
      cor = 'amarelo';
    } else {
      nivelSeguranca = 'baixo';
      mensagem = 'CUIDADO! Este site pode ser perigoso.';
      cor = 'vermelho';
    }
   
    // Adicionar detalhes específicos à mensagem
    if (!resultados.usaHTTPS) {
      mensagem += ' O site não usa HTTPS.';
    }
   
    if (resultados.dominioSuspeito) {
      mensagem += ' O domínio parece suspeito.';
    }
   
    if (resultados.siteMalicioso) {
      mensagem += ' Este site foi reportado como malicioso.';
    }
   
    // Enviar notificação para o usuário
    notificarUsuario(tabId, nivelSeguranca, mensagem, cor, resultados, pontuacao);
   
    // Salvar no histórico
    salvarNoHistorico(url, nivelSeguranca, pontuacao);
   
  } catch (erro) {
    console.error('Erro ao verificar segurança:', erro);
  }
}
 
function calcularPontuacaoSeguranca(resultados) {
  // Pontuação base: 100 pontos
  let pontuacao = 100;
 
  // Penalidades
  if (!resultados.usaHTTPS) pontuacao -= 40;
  if (resultados.certificadoInvalido) pontuacao -= 30;
  if (resultados.dominioSuspeito) pontuacao -= 50;
  if (resultados.siteMalicioso) pontuacao -= 70;
  if (resultados.temFormularioInseguro) pontuacao -= 20;
 
  // Garantir que a pontuação esteja entre 0 e 100
  return Math.max(0, Math.min(100, pontuacao));
}
 
function notificarUsuario(tabId, nivel, mensagem, cor, resultados, pontuacao) {
  // Alterar o ícone da extensão conforme o nível de segurança
  chrome.action.setIcon({
    tabId: tabId,
    path: `icons/icon48_${cor}.png`
  });
 
  // Armazenar resultado para exibir no popup
  chrome.storage.local.set({
    [`site_${tabId}`]: {
      nivel: nivel,
      mensagem: mensagem,
      resultados: resultados,
      pontuacao: pontuacao,
      timestamp: Date.now()
    }
  });
}
 
function salvarNoHistorico(url, nivel, pontuacao) {
  // Obter histórico atual
  chrome.storage.local.get('historico', (data) => {
    const historico = data.historico || [];
   
    // Adicionar nova entrada (limitando a 100 entradas)
    historico.unshift({
      url: url,
      dominio: new URL(url).hostname,
      nivel: nivel,
      pontuacao: pontuacao,
      timestamp: Date.now()
    });
   
    // Manter apenas as 100 entradas mais recentes
    if (historico.length > 100) {
      historico.pop();
    }
   
    // Salvar histórico atualizado
    chrome.storage.local.set({ historico: historico });
  });
}