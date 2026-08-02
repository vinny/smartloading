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
	$lang = array();
}

$lang = array_merge($lang, array(
	'SMARTLOADING_TITLE'					=> 'Smart Loading',
	'SMARTLOADING_SETTINGS'					=> 'Configurações do Smart Loading',
	'SMARTLOADING_SETTINGS_EXPLAIN'			=> 'Configure o carregamento infinito de tópicos e mensagens.',
	'SMARTLOADING_ENABLED'					=> 'Ativar Smart Loading',
	'SMARTLOADING_ENABLED_EXPLAIN'			=> 'Ativa ou desativa a funcionalidade de carregamento infinito no fórum.',
	'SMARTLOADING_MODE'						=> 'Modo de Operação',
	'SMARTLOADING_MODE_EXPLAIN'				=> 'Selecione onde o carregamento infinito deve funcionar.',
	'SMARTLOADING_MODE_TOPICS'				=> 'Apenas na lista de tópicos (viewforum)',
	'SMARTLOADING_MODE_POSTS'				=> 'Apenas no fluxo de mensagens (viewtopic)',
	'SMARTLOADING_MODE_BOTH'				=> 'Em ambos (tópicos e mensagens)',
	'SMARTLOADING_THRESHOLD'				=> 'Limite para Disparo (px)',
	'SMARTLOADING_THRESHOLD_EXPLAIN'		=> 'Distância em pixels do fim da tela para iniciar o carregamento da próxima página.',
	'SMARTLOADING_MAX_CACHE'				=> 'Máximo de Páginas em Cache',
	'SMARTLOADING_MAX_CACHE_EXPLAIN'		=> 'Quantidade máxima de páginas armazenadas em memória cache.',
	'SMARTLOADING_SHOW_PAGE_DIVIDER'		=> 'Exibir Divisores de Página',
	'SMARTLOADING_SHOW_PAGE_DIVIDER_EXPLAIN'	=> 'Exibe um divisor visual discreto entre as páginas carregadas.',
	'SMARTLOADING_SHOW_TOPBUTTON'			=> 'Exibir Botão Voltar ao Topo',
	'SMARTLOADING_SHOW_TOPBUTTON_EXPLAIN'	=> 'Exibe um botão flutuante para retornar rapidamente ao topo.',
	'SMARTLOADING_RESTORE_SCROLL'			=> 'Restaurar Posição da Rolagem',
	'SMARTLOADING_RESTORE_SCROLL_EXPLAIN'	=> 'Preserva a posição da tela ao retornar pelo histórico do navegador.',
	'SMARTLOADING_UPDATE_URL'				=> 'Atualizar URL Automaticamente',
	'SMARTLOADING_UPDATE_URL_EXPLAIN'		=> 'Atualiza a barra de endereço dinamicamente ao rolar entre as páginas.',
	'SMARTLOADING_SAVED'					=> 'Configurações salvas com sucesso.',
	'SMARTLOADING_LOAD_MORE'				=> 'Carregar Mais',
	'SMARTLOADING_LOADING'					=> 'Carregando...',
	'SMARTLOADING_NO_MORE'					=> 'Sem mais itens para carregar',
	'SMARTLOADING_BACK_TO_TOP'				=> 'Voltar ao Topo',
	'SMARTLOADING_NEW_ITEMS'				=> 'Novo conteúdo carregado',
	'SMARTLOADING_PAGE'						=> 'Página',
));
