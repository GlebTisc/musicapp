<?php

namespace App\Services\Clients;

use GuzzleHttp\Cookie\CookieJar;
use GuzzleHttp\Cookie\SetCookie;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Http;

class BaseClient
{
    protected string $baseUrl;


    /**
     * Base method that contains necessary configuration; forces Request into JSON
     */
    protected function jsonClient(): PendingRequest
    {
        return Http::baseUrl($this->baseUrl)
            ->timeout(10)
            ->acceptJson()
            ->asJson()
        ;
    }


    /**
     * Forces response to be JSON
     */
    protected function multipartClient(): PendingRequest
    {
        return Http::baseUrl($this->baseUrl)
            ->timeout(120)
            ->acceptJson();
    }


    /**
     * Add cookies to the request
     */
    protected function withCookies(PendingRequest $request, array $cookies): PendingRequest
    {
        if (empty($cookies)) {
            return $request;
        }

        $host = parse_url($this->baseUrl, PHP_URL_HOST);

        $jar = new CookieJar();
        foreach ($cookies as $name => $value) {
            $jar->setCookie(new SetCookie([
                'Name'   => $name,
                'Value'  => $value,
                'Domain' => $host,
                'Path'   => '/',
            ]));
        }

        return $request->withOptions(['cookies' => $jar]);
    }
}
