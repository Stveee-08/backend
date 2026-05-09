import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

public class CheckGeminiLatestSearch {
    public static void main(String[] args) throws Exception {
        String apiKey = "AIzaSyDAy7RwenH0Q7FNkFf4meJjOezgJnhyUiQ";
        String payload = "{\"contents\": [{\"parts\":[{\"text\": \"Berita hari ini\"}]}], \"tools\": [{\"google_search\": {}}]}";
        
        HttpClient client = HttpClient.newHttpClient();
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create("https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=" + apiKey))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(payload))
                .build();
                
        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
        System.out.println("Status: " + response.statusCode());
        System.out.println("Body: " + response.body());
    }
}
