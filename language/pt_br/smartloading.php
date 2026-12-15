<?php
/**
 *
 * Smart Loading extension for the phpBB Forum Software package.
 *
 * @copyright (c) 2026 Vinny <https://github.com/vinny/smartloading>
 * @license GNU General Public License, version 2 (GPL-2.0)
 *
 */

if (!defined('IN_PHPBB'))
{
	exit;
}

if (empty($lang) || !is_array($lang))
{
	$lang = [];
}

$lang = array_merge($lang, [
	'SMARTLOADING_TITLE'						=> 'Smart Loading',
	'SMARTLOADING_SETTINGS'						=> 'Configurações do Smart Loading',
	'SMARTLOADING_SETTINGS_EXPLAIN'				=> 'Configure o carregamento infinito, auxiliares de navegação, skeleton loaders, detecção de rede e anúncios entre páginas para tópicos e mensagens.',
	'SMARTLOADING_ENABLED'						=> 'Ativar Smart Loading',
	'SMARTLOADING_ENABLED_EXPLAIN'				=> 'Ativa ou desativa a funcionalidade do Smart Loading no fórum.',
	'SMARTLOADING_MODE'							=> 'Modo de Operação',
	'SMARTLOADING_MODE_EXPLAIN'					=> 'Selecione onde o Smart Loading deve funcionar.',
	'SMARTLOADING_MODE_TOPICS'					=> 'Apenas na lista de tópicos (viewforum)',
	'SMARTLOADING_MODE_POSTS'					=> 'Apenas no fluxo de mensagens (viewtopic)',
	'SMARTLOADING_MODE_BOTH'					=> 'Em ambos (tópicos e mensagens)',
	'SMARTLOADING_THRESHOLD'					=> 'Limite para Disparo (px)',
	'SMARTLOADING_THRESHOLD_EXPLAIN'			=> 'Distância em pixels do fim da tela para iniciar o carregamento da próxima página.',
	'SMARTLOADING_MAX_CACHE'					=> 'Máximo de Páginas em Cache',
	'SMARTLOADING_MAX_CACHE_EXPLAIN'			=> 'Quantidade máxima de páginas armazenadas em memória cache.',
	'SMARTLOADING_SHOW_PAGE_DIVIDER'			=> 'Exibir Divisores de Página',
	'SMARTLOADING_SHOW_PAGE_DIVIDER_EXPLAIN'	=> 'Exibe um divisor visual discreto entre as páginas carregadas.',
	'SMARTLOADING_SHOW_TOPBUTTON'				=> 'Exibir Botão Voltar ao Topo',
	'SMARTLOADING_SHOW_TOPBUTTON_EXPLAIN'		=> 'Exibe um botão flutuante para retornar rapidamente ao topo.',
	'SMARTLOADING_RESTORE_SCROLL'				=> 'Restaurar Posição da Rolagem',
	'SMARTLOADING_RESTORE_SCROLL_EXPLAIN'		=> 'Preserva a posição da tela ao retornar pelo histórico do navegador.',
	'SMARTLOADING_UPDATE_URL'					=> 'Atualizar URL Automaticamente',
	'SMARTLOADING_UPDATE_URL_EXPLAIN'			=> 'Atualiza a barra de endereço dinamicamente ao rolar entre as páginas.',
	'SMARTLOADING_INFINITE_SCROLL'				=> 'Carregamento Infinito',
	'SMARTLOADING_INFINITE_SCROLL_EXPLAIN'		=> 'Carrega mais conteúdos automaticamente ao rolar a página. Quando desativado, o botão "Carregar Mais" será exibido para os usuários clicarem.',
	'SMARTLOADING_DETECT_SLOW_CONN'				=> 'Detectar Conexão Lenta',
	'SMARTLOADING_DETECT_SLOW_CONN_EXPLAIN'		=> 'Muda automaticamente para o botão "Carregar Mais" em redes móveis lentas (3G/2G) ou quando o Modo de Economia de Dados estiver ativo.',
	'SMARTLOADING_SHOW_PROGRESSBAR'				=> 'Exibir Progresso Flutuante',
	'SMARTLOADING_SHOW_PROGRESSBAR_EXPLAIN'		=> 'Exibe um crachá fixo no canto inferior esquerdo informando a página atual.',
	'SMARTLOADING_SHOW_MINIMAP'					=> 'Exibir Mini Mapa Lateral',
	'SMARTLOADING_SHOW_MINIMAP_EXPLAIN'			=> 'Exibe um mini mapa vertical interativo fixado na lateral direita da tela.',
	'SMARTLOADING_SKELETON_LOADER'				=> 'Usar Skeleton Shimmer Loader',
	'SMARTLOADING_SKELETON_LOADER_EXPLAIN'		=> 'Exibe blocos animados com efeito shimmer enquanto carrega novo conteúdo.',
	'SMARTLOADING_AD_FREQUENCY'					=> 'Frequência do Anúncio (Páginas)',
	'SMARTLOADING_AD_FREQUENCY_EXPLAIN'			=> 'Insere um banner de anúncio a cada N páginas carregadas.',
	'SMARTLOADING_AD_CODE'						=> 'Código de Anúncio HTML / AdSense',
	'SMARTLOADING_AD_CODE_EXPLAIN'				=> 'Insira o código HTML ou JavaScript dos anúncios para exibir entre as páginas carregadas. Deixe em branco para desativar.',
	'SMARTLOADING_SAVED'						=> 'Configurações do Smart Loading salvas com sucesso.',

	'SMARTLOADING_LOAD_MORE'					=> 'Carregar Mais',
	'SMARTLOADING_LOADING'						=> 'Carregando...',
	'SMARTLOADING_RETRY'						=> 'Tentar novamente',
	'SMARTLOADING_NO_MORE'						=> 'Sem mais itens para carregar',
	'SMARTLOADING_BACK_TO_TOP'					=> 'Voltar ao Topo',
	'SMARTLOADING_NEW_ITEMS'					=> 'Novo conteúdo carregado',
	'SMARTLOADING_PAGE'							=> 'Página',
	'SMARTLOADING_ADVERTISEMENT'				=> 'Publicidade',

	'SMARTLOADING_SUPPORT_STAR'					=> 'Se você gosta desta extensão, por favor dê uma estrela no <a href="https://github.com/vinny/smartloading" target="_blank" rel="noopener"><i class="icon fa fa-github fa-fw" aria-hidden="true"></i>GitHub</a>.',
	'SMARTLOADING_SUPPORT_DONATE'				=> 'Se você a considera útil, também pode apoiar o desenvolvimento com uma <a href="https://ko-fi.com/J3J51IS0BE" target="_blank" rel="noopener"><i class="icon fa fa-heart fa-fw" aria-hidden="true"></i>doação</a> (opcional).',
]);
