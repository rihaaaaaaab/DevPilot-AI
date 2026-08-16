<?php

namespace App\Services;

use App\Enums\AiGenerationType;
use App\Models\AiGeneration;
use App\Models\Project;
use App\Models\User;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class AiGenerationService
{
    /** Endpoint chat d'un serveur Ollama local (aucune clé API requise) */
    private const API_URL = '%s/api/chat';

    // ─────────────────────────────────────────────────────────────────────────
    // Public generation methods
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Génère un cahier des charges structuré en Markdown.
     */
    public function generateCahierDesCharges(
        string $description,
        Project $project,
        User $user,
    ): string {
        $systemPrompt = <<<'SYSTEM'
Tu es un expert en gestion de projets web pour une agence digitale.
Génère un cahier des charges professionnel et structuré en Markdown.
Inclus les sections : Contexte, Objectifs, Périmètre fonctionnel, Contraintes techniques,
Livrables attendus, Critères d'acceptation.
Réponds uniquement avec le document Markdown, sans encadrement de code.
SYSTEM;

        $output = $this->callOllamaText($systemPrompt, $description);

        $this->persist($project, $user, AiGenerationType::CahierDesCharges, $description, $output);

        return $output;
    }

    /**
     * Retourne une liste de fonctionnalités (nom + description courte).
     *
     * @return array<int, array{nom: string, description: string}>
     */
    public function generateFonctionnalites(
        string $description,
        Project $project,
        User $user,
    ): array {
        $systemPrompt = <<<'SYSTEM'
Tu es un expert en analyse fonctionnelle pour une agence web.
À partir de la description fournie, liste les fonctionnalités principales du projet.
Réponds UNIQUEMENT avec un tableau JSON valide, sans explication ni texte autour.
Chaque élément doit avoir les clés "nom" (string) et "description" (string, 1-2 phrases max).
Exemple : [{"nom": "Authentification", "description": "Connexion et inscription des utilisateurs."}]
SYSTEM;

        $raw = $this->callOllamaText($systemPrompt, $description);
        $output = $this->parseJsonArray($raw);

        $this->persist($project, $user, AiGenerationType::Fonctionnalites, $description, json_encode($output, JSON_UNESCAPED_UNICODE));

        return $output;
    }

    /**
     * Retourne des User Stories structurées.
     *
     * @return array<int, array{role: string, action: string, benefice: string}>
     */
    public function generateUserStories(
        string $description,
        Project $project,
        User $user,
    ): array {
        $systemPrompt = <<<'SYSTEM'
Tu es un Product Owner expérimenté.
À partir de la description fournie, génère des User Stories au format Agile.
Réponds UNIQUEMENT avec un tableau JSON valide, sans explication ni texte autour.
Chaque élément doit avoir les clés "role" (string), "action" (string), "benefice" (string).
Exemple : [{"role": "administrateur", "action": "gérer les utilisateurs", "benefice": "contrôler les accès"}]
SYSTEM;

        $raw = $this->callOllamaText($systemPrompt, $description);
        $output = $this->parseJsonArray($raw);

        $this->persist($project, $user, AiGenerationType::UserStories, $description, json_encode($output, JSON_UNESCAPED_UNICODE));

        return $output;
    }

    /**
     * Transforme des User Stories en tâches de développement.
     *
     * @param  array<int, array{role: string, action: string, benefice: string}>  $userStories
     * @return array<int, array{titre: string, description: string, estimation_heures: int}>
     */
    public function generateTaches(
        array $userStories,
        Project $project,
        User $user,
    ): array {
        $systemPrompt = <<<'SYSTEM'
Tu es un lead développeur web.
À partir des User Stories fournies, génère des tâches de développement concrètes.
Réponds UNIQUEMENT avec un tableau JSON valide, sans explication ni texte autour.
Chaque tâche doit avoir les clés "titre" (string), "description" (string), "estimation_heures" (integer).
SYSTEM;

        $input = json_encode($userStories, JSON_UNESCAPED_UNICODE);
        $raw = $this->callOllamaText($systemPrompt, $input);
        $output = $this->parseJsonArray($raw);

        $this->persist($project, $user, AiGenerationType::Taches, $input, json_encode($output, JSON_UNESCAPED_UNICODE));

        return $output;
    }

    /**
     * Retourne une estimation budgétaire et temporelle.
     *
     * @return array{duree_semaines: int, cout_estime_euros: int, justification: string}
     */
    public function generateEstimation(
        string $description,
        Project $project,
        User $user,
    ): array {
        $systemPrompt = <<<'SYSTEM'
Tu es un chef de projet senior dans une agence web française.
À partir de la description fournie, génère une estimation réaliste du projet.
Réponds UNIQUEMENT avec un objet JSON valide, sans explication ni texte autour.
L'objet doit avoir les clés :
- "duree_semaines" (integer) : durée totale estimée en semaines
- "cout_estime_euros" (integer) : coût total estimé en euros HT
- "justification" (string) : explication courte de l'estimation (3-4 phrases max)
SYSTEM;

        $raw = $this->callOllamaText($systemPrompt, $description);
        $output = $this->parseJsonObject($raw);

        $this->persist($project, $user, AiGenerationType::Estimation, $description, json_encode($output, JSON_UNESCAPED_UNICODE));

        return $output;
    }

    /**
     * Génère un compte rendu structuré à partir de notes brutes de réunion.
     */
    public function generateResumeReunion(
        string $notes,
        Project $project,
        User $user,
    ): string {
        $systemPrompt = <<<'SYSTEM'
Tu es un expert en communication professionnelle.
À partir des notes brutes de réunion fournies, génère un compte rendu structuré en Markdown.
Inclus les sections : Résumé exécutif, Points discutés, Décisions prises, Actions à suivre (avec responsable si mentionné), Prochaines étapes.
Réponds uniquement avec le document Markdown, sans encadrement de code.
SYSTEM;

        $output = $this->callOllamaText($systemPrompt, $notes);

        $this->persist($project, $user, AiGenerationType::ResumeReunion, $notes, $output);

        return $output;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Private helpers
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Appelle un modèle Ollama local (gratuit, sans clé API) et retourne le texte brut de la réponse.
     *
     * @throws RuntimeException si Ollama est injoignable ou retourne une erreur.
     */
    private function callOllamaText(string $systemPrompt, string $userMessage): string
    {
        $baseUrl = rtrim(config('services.ollama.url'), '/');
        $model = config('services.ollama.model');

        // L'inférence locale sur CPU peut dépasser la limite par défaut de PHP (30s).
        set_time_limit(180);

        try {
            $response = Http::timeout(150)
                ->post(sprintf(self::API_URL, $baseUrl), [
                    'model' => $model,
                    'messages' => [
                        ['role' => 'system', 'content' => $systemPrompt],
                        ['role' => 'user', 'content' => $userMessage],
                    ],
                    'stream' => false,
                ]);
        } catch (ConnectionException $e) {
            throw new RuntimeException(
                "Impossible de joindre Ollama sur {$baseUrl}. Vérifiez qu'Ollama est lancé (ollama serve) et que le modèle « {$model} » est téléchargé (ollama pull {$model})."
            );
        }

        if ($response->failed()) {
            $error = $response->json('error', $response->body());
            throw new RuntimeException("Erreur Ollama : {$error}");
        }

        return trim($response->json('message.content', ''));
    }

    /**
     * Parse une réponse JSON attendue comme un tableau.
     *
     * @return array<int, mixed>
     *
     * @throws RuntimeException si le JSON est invalide.
     */
    private function parseJsonArray(string $raw): array
    {
        $cleaned = $this->extractJsonFromMarkdown($raw);
        $decoded = json_decode($cleaned, true);

        if (json_last_error() !== JSON_ERROR_NONE || ! is_array($decoded)) {
            throw new RuntimeException(
                'La réponse IA n\'est pas un JSON valide : '.json_last_error_msg().' — '.substr($raw, 0, 200)
            );
        }

        // S'assurer que c'est bien un tableau indexé (pas un objet)
        if (! array_is_list($decoded)) {
            // Anthropic a parfois retourné {"items": [...]} — essayer d'en extraire la liste
            $first = reset($decoded);
            if (is_array($first) && array_is_list($first)) {
                return $first;
            }
            throw new RuntimeException('La réponse IA est un objet JSON, un tableau était attendu.');
        }

        return $decoded;
    }

    /**
     * Parse une réponse JSON attendue comme un objet associatif.
     *
     * @return array<string, mixed>
     *
     * @throws RuntimeException si le JSON est invalide.
     */
    private function parseJsonObject(string $raw): array
    {
        $cleaned = $this->extractJsonFromMarkdown($raw);
        $decoded = json_decode($cleaned, true);

        if (json_last_error() !== JSON_ERROR_NONE || ! is_array($decoded)) {
            throw new RuntimeException(
                'La réponse IA n\'est pas un JSON valide : '.json_last_error_msg()
            );
        }

        return $decoded;
    }

    /**
     * Extrait le JSON brut si la réponse est enveloppée dans un bloc ```json … ```.
     */
    private function extractJsonFromMarkdown(string $text): string
    {
        if (preg_match('/```(?:json)?\s*([\s\S]*?)```/i', $text, $m)) {
            return trim($m[1]);
        }

        return trim($text);
    }

    /**
     * Persiste la génération en base.
     */
    private function persist(
        Project $project,
        User $user,
        AiGenerationType $type,
        string $inputPrompt,
        string $outputContent,
    ): AiGeneration {
        return AiGeneration::create([
            'project_id' => $project->id,
            'user_id' => $user->id,
            'type' => $type,
            'input_prompt' => $inputPrompt,
            'output_content' => $outputContent,
        ]);
    }
}
