package com.evaluation.springboot.util;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

public class EmbeddingUtility {

    public static double cosineSimilarity(Map<String, Integer> leftCounts, Map<String, Integer> rightCounts) {
        if (leftCounts == null || rightCounts == null) return 0;
        Set<String> vocabulary = new HashSet<>();
        vocabulary.addAll(leftCounts.keySet());
        vocabulary.addAll(rightCounts.keySet());

        double dot = 0;
        double leftMagnitude = 0;
        double rightMagnitude = 0;
        for (String term : vocabulary) {
            int a = leftCounts.getOrDefault(term, 0);
            int b = rightCounts.getOrDefault(term, 0);
            dot += a * b;
            leftMagnitude += a * a;
            rightMagnitude += b * b;
        }
        if (leftMagnitude == 0 || rightMagnitude == 0) return 0;
        return dot / (Math.sqrt(leftMagnitude) * Math.sqrt(rightMagnitude));
    }

    public static Map<String, Integer> wordCounts(String text) {
        Map<String, Integer> counts = new HashMap<>();
        if (text == null) return counts;
        for (String word : tokenize(text)) {
            counts.put(word, counts.getOrDefault(word, 0) + 1);
        }
        return counts;
    }

    public static List<String> tokenize(String text) {
        List<String> words = new ArrayList<>();
        if (text == null) return words;
        String cleaned = text.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9\\s]", " ");
        for (String word : cleaned.split("\\s+")) {
            if (!word.isBlank()) words.add(word);
        }
        return words;
    }
}
